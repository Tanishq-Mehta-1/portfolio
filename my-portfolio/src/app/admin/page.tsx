"use client";

import React, { useState } from "react";
import initialData from "@/data/portfolio.json";
import { ResumeDownloadButton } from "@/components/ResumeDownloadButton";
import { Plus, Trash2, Save, ArrowLeft, Lock, ArrowUp, ArrowDown } from "lucide-react";
import Link from "next/link";
import { getProjectTechTags, getSkillsWithProjectTech } from "@/lib/projectSkills";

const GITHUB_OWNER = process.env.GITHUB_OWNER || "Tanishq-Mehta-1";
const GITHUB_REPO = process.env.GITHUB_REPO || "portfolio";
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || "main";
const JSON_PATH = "my-portfolio/src/data/portfolio.json";
const PUBLIC_ASSETS_PATH = "my-portfolio/public/projects";

type Tab = "projects" | "news" | "skills" | "experience" | "achievements" | "profile";

// Helper to safely base64-encode UTF-8 strings (handles symbols like –, •, emojis)
function utf8ToBase64(str: string) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

export default function AdminDashboard() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("projects");
  const [data, setData] = useState<any>({
    ...initialData,
    experience: initialData.experience || [],
    achievements: initialData.achievements || [],
  });
  const projectSkillExclusions = data.projectSkillExclusions || [];
  const excludedProjectTech = new Set(
    projectSkillExclusions.map((skill: string) => skill.trim().toLowerCase())
  );
  const technicalSkills = getSkillsWithProjectTech(
    data.skills,
    data.projects,
    projectSkillExclusions
  );
  const projectTech = getProjectTechTags(data.projects);
  const [status, setStatus] = useState<{ type: "idle" | "saving" | "ok" | "err"; msg?: string }>({
    type: "idle",
  });

  const moveItem = (
    section: "projects" | "experience" | "achievements",
    index: number,
    direction: -1 | 1
  ) => {
    const list = [...(data[section] || [])];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    setData({ ...data, [section]: list });
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const vault = process.env.ADMIN_VAULT;
    if (!vault) {
      setAuthError("Admin credentials are not configured for this build.");
      return;
    }
    try {
      const [saltBase64, ivBase64, encryptedBase64] = vault.split(".");
      const decode = (value: string) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
      const keyMaterial = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
      );
      const key = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: decode(saltBase64), iterations: 310_000, hash: "SHA-256" },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        false,
        ["decrypt"]
      );
      const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: decode(ivBase64) },
        key,
        decode(encryptedBase64)
      );
      const credentials = JSON.parse(new TextDecoder().decode(decrypted)) as { token?: string };
      if (process.env.NODE_ENV !== "development" && !credentials.token?.trim()) {
        setAuthError("GitHub token is missing from the deployment configuration.");
        return;
      }
      setToken(credentials.token || "");
      setPassword("");
      setUnlocked(true);
    } catch {
      setAuthError("Incorrect password.");
    }
  };

  const handlePublish = async () => {
    const isDev = process.env.NODE_ENV === "development";
    setStatus({ type: "saving", msg: isDev ? "Saving locally..." : "Committing to GitHub..." });
    try {
      if (isDev) {
        const res = await fetch("/api/local-save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data }),
        });
        if (!res.ok) throw new Error(`Local save failed: ${await res.text()}`);
        setStatus({ type: "ok", msg: "Saved locally to src/data/portfolio.json!" });
        return;
      }
      const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${JSON_PATH}`;
      const headers = {
        Authorization: `Bearer ${token.trim()}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      };

      const getRes = await fetch(`${apiUrl}?ref=${GITHUB_BRANCH}`, { headers });
      if (getRes.status === 401) {
        throw new Error("GitHub rejected the publishing token (401). Update the GHUB_TOKEN repository secret and redeploy.");
      }
      if (!getRes.ok) throw new Error(`Failed to fetch SHA: ${await getRes.text()}`);
      const { sha } = await getRes.json();

      const formattedJson = JSON.stringify(data, null, 2) + "\n";
      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          message: "chore(portfolio): update content via /admin",
          content: utf8ToBase64(formattedJson),
          sha,
          branch: GITHUB_BRANCH,
        }),
      });

      if (!putRes.ok) throw new Error(`Commit failed: ${await putRes.text()}`);
      setStatus({
        type: "ok",
        msg: "Committed to GitHub! GitHub Actions will deploy your live site in ~45s.",
      });
    } catch (e: any) {
      setStatus({ type: "err", msg: e.message });
    }
  };

  const handleImageUpload = async (file: File, projectIndex: number) => {
    setStatus({ type: "saving", msg: `Uploading ${file.name}...` });
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      bytes.forEach((b) => (binary += String.fromCharCode(b)));
      const base64Content = btoa(binary);

      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
      if (process.env.NODE_ENV === "development") {
        const res = await fetch("/api/local-upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: safeName, base64: base64Content }),
        });
        if (!res.ok) throw new Error(`Local upload failed: ${await res.text()}`);
        const updated = [...data.projects];
        updated[projectIndex].imageUrl = `/projects/${safeName}`;
        setData({ ...data, projects: updated });
        setStatus({ type: "ok", msg: "Image saved locally! Click Save & Publish to update portfolio.json." });
        return;
      }
      const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${PUBLIC_ASSETS_PATH}/${safeName}`;

      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token.trim()}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `chore(assets): upload ${safeName}`,
          content: base64Content,
          branch: GITHUB_BRANCH,
        }),
      });

      if (!putRes.ok) throw new Error(`Upload failed: ${await putRes.text()}`);

      const updated = [...data.projects];
      updated[projectIndex].imageUrl = `/projects/${safeName}`;
      setData({ ...data, projects: updated });
      setStatus({ type: "ok", msg: "Image uploaded! Click Save & Publish to update portfolio.json." });
    } catch (err: any) {
      setStatus({ type: "err", msg: err.message });
    }
  };

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 flex items-center justify-center p-6">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm border border-neutral-800 bg-neutral-950 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-mono text-white">
            <Lock className="w-4 h-4 text-neutral-400" />
            <span>Admin Access</span>
          </div>
          <input
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-neutral-600"
            autoComplete="current-password"
            autoFocus
          />
          {authError && <p className="text-xs font-mono text-red-400">{authError}</p>}
          <button
            type="submit"
            disabled={!password}
            className="w-full bg-neutral-100 text-neutral-950 hover:bg-white disabled:opacity-50 py-2 text-xs font-mono font-medium transition-colors"
          >
            Unlock Dashboard
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 pb-20">
      <header className="sticky top-0 z-10 bg-[#0a0a0a]/90 backdrop-blur border-b border-neutral-800">
        <div className="max-w-4xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-400 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Site
            </Link>
            <span className="text-neutral-700">|</span>
            <h1 className="text-sm font-mono font-medium text-white">Portfolio CMS</h1>
          </div>

          <div className="flex items-center gap-3">
            <ResumeDownloadButton data={data} />
            <button
              onClick={handlePublish}
              disabled={status.type === "saving"}
              className="inline-flex items-center gap-2 bg-emerald-500 text-neutral-950 hover:bg-emerald-400 disabled:opacity-50 px-3.5 py-1.5 text-xs font-mono font-medium transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {status.type === "saving" ? "Saving..." : "Save & Publish"}
            </button>
          </div>
        </div>

        {status.msg && (
          <div
            className={`text-xs font-mono px-6 py-2 border-t ${
              status.type === "err"
                ? "bg-red-950/50 border-red-900 text-red-300"
                : "bg-emerald-950/40 border-emerald-900 text-emerald-300"
            }`}
          >
            <div className="max-w-4xl mx-auto">{status.msg}</div>
          </div>
        )}
      </header>

      <div className="max-w-4xl mx-auto px-6 pt-8 space-y-8">
        <nav className="flex flex-wrap gap-2 border-b border-neutral-800 pb-4">
          {(["projects", "news", "skills", "experience", "achievements", "profile"] as Tab[]).map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors ${
                  activeTab === tab
                    ? "bg-neutral-100 text-neutral-950 font-medium"
                    : "text-neutral-400 hover:text-white border border-neutral-800"
                }`}
              >
                {tab}
              </button>
            )
          )}
        </nav>

        {/* PROJECTS TAB */}
        {activeTab === "projects" && (
          <div className="space-y-6">
            <button
              onClick={() =>
                setData({
                  ...data,
                  projects: [
                    {
                      title: "New Project",
                      tech: ["Go", "Systems"],
                      period: "12/2026 – Present",
                      summary: "One-line summary for portfolio card.",
                      highlights: ["Action verb + metric + tech for ATS resume."],
                      demoUrl: "",
                      repoUrl: "",
                      imageUrl: "",
                      featuredInResume: true,
                    },
                    ...data.projects,
                  ],
                })
              }
              className="inline-flex items-center gap-2 border border-neutral-700 hover:border-white px-3 py-1.5 text-xs font-mono text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Add Project
            </button>

            {data.projects.map((proj: any, i: number) => (
              <div key={i} className="border border-neutral-800 bg-neutral-900/20 p-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-mono text-neutral-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={proj.visible !== false}
                        onChange={(e) => {
                          const updated = [...data.projects];
                          updated[i].visible = e.target.checked;
                          setData({ ...data, projects: updated });
                        }}
                      />
                      Show on Website
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-mono text-neutral-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={proj.featuredInResume}
                        onChange={(e) => {
                          const updated = [...data.projects];
                          updated[i].featuredInResume = e.target.checked;
                          setData({ ...data, projects: updated });
                        }}
                      />
                      Include in ATS Resume PDF
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => moveItem("projects", i, -1)}
                      disabled={i === 0}
                      title="Move up"
                      className="text-neutral-400 hover:text-white disabled:opacity-30 p-1"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem("projects", i, 1)}
                      disabled={i === data.projects.length - 1}
                      title="Move down"
                      className="text-neutral-400 hover:text-white disabled:opacity-30 p-1"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setData({
                          ...data,
                          projects: data.projects.filter((_: any, idx: number) => idx !== i),
                        })
                      }
                      className="text-xs font-mono text-red-400 hover:text-red-300 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Title"
                    value={proj.title}
                    onChange={(e) => {
                      const updated = [...data.projects];
                      updated[i].title = e.target.value;
                      setData({ ...data, projects: updated });
                    }}
                    className="bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-white"
                  />
                  <input
                    placeholder="Period"
                    value={proj.period}
                    onChange={(e) => {
                      const updated = [...data.projects];
                      updated[i].period = e.target.value;
                      setData({ ...data, projects: updated });
                    }}
                    className="bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm font-mono text-white"
                  />
                  <input
                    placeholder="GitHub Repo URL"
                    value={proj.repoUrl || ""}
                    onChange={(e) => {
                      const updated = [...data.projects];
                      updated[i].repoUrl = e.target.value;
                      setData({ ...data, projects: updated });
                    }}
                    className="bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs font-mono text-white"
                  />
                  <input
                    placeholder="Live Demo URL"
                    value={proj.demoUrl || ""}
                    onChange={(e) => {
                      const updated = [...data.projects];
                      updated[i].demoUrl = e.target.value;
                      setData({ ...data, projects: updated });
                    }}
                    className="bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs font-mono text-white"
                  />
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                    <input
                      placeholder="Cover Image URL (or upload a file →)"
                      value={proj.imageUrl || ""}
                      onChange={(e) => {
                        const updated = [...data.projects];
                        updated[i].imageUrl = e.target.value;
                        setData({ ...data, projects: updated });
                      }}
                      className="flex-1 bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs font-mono text-white"
                    />
                    <label className="cursor-pointer bg-neutral-800 hover:bg-neutral-700 px-3 py-2 text-xs font-mono text-neutral-200">
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, i);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <input
                  placeholder="Tech Stack (comma separated)"
                  value={proj.tech.join(", ")}
                  onChange={(e) => {
                    const updated = [...data.projects];
                    updated[i].tech = e.target.value
                      .split(",")
                      .map((s: string) => s.trim())
                      .filter(Boolean);
                    setData({ ...data, projects: updated });
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs font-mono text-neutral-300"
                />

                <input
                  placeholder="Website Card Summary"
                  value={proj.summary}
                  onChange={(e) => {
                    const updated = [...data.projects];
                    updated[i].summary = e.target.value;
                    setData({ ...data, projects: updated });
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-neutral-300"
                />

                <textarea
                  rows={3}
                  placeholder="ATS Resume Bullets (one per line)"
                  value={proj.highlights.join("\n")}
                  onChange={(e) => {
                    const updated = [...data.projects];
                    updated[i].highlights = e.target.value.split("\n");
                    setData({ ...data, projects: updated });
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 p-3 text-xs text-neutral-300 leading-relaxed"
                />
              </div>
            ))}
          </div>
        )}

        {/* NEWS TAB */}
        {activeTab === "news" && (
          <div className="space-y-4">
            <button
              onClick={() =>
                setData({
                  ...data,
                  news: [{ date: "12/2026", content: "" }, ...data.news],
                })
              }
              className="inline-flex items-center gap-2 border border-neutral-700 hover:border-white px-3 py-1.5 text-xs font-mono text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Add News Item
            </button>

            {data.news.map((item: any, i: number) => (
              <div key={i} className="flex gap-3 items-center">
                <input
                  value={item.date}
                  onChange={(e) => {
                    const updated = [...data.news];
                    updated[i].date = e.target.value;
                    setData({ ...data, news: updated });
                  }}
                  className="w-28 bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs font-mono text-white"
                />
                <input
                  placeholder="Update text..."
                  value={item.content}
                  onChange={(e) => {
                    const updated = [...data.news];
                    updated[i].content = e.target.value;
                    setData({ ...data, news: updated });
                  }}
                  className="flex-1 bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-white"
                />
                <button
                  onClick={() =>
                    setData({
                      ...data,
                      news: data.news.filter((_: any, idx: number) => idx !== i),
                    })
                  }
                  className="text-neutral-500 hover:text-red-400 p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* SKILLS TAB */}
        {activeTab === "skills" && (
          <div className="space-y-4">
            <p className="text-xs text-neutral-400">
              Pre-added skills stay in the stack. Project tags are included by default; use these checkboxes
              to hide any from the site and resume. New project tags are included automatically.
            </p>
            {Object.entries(data.skills).map(([category, items]: [string, any]) => (
              <div key={category} className="space-y-1.5">
                <label className="text-xs font-mono text-neutral-400">{category}</label>
                <input
                  value={items.join(", ")}
                  onChange={(e) => {
                    setData({
                      ...data,
                      skills: {
                        ...data.skills,
                        [category]: e.target.value
                          .split(",")
                          .map((s: string) => s.trim())
                          .filter(Boolean),
                      },
                    });
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-white"
                />
              </div>
            ))}
            <div className="space-y-3 border-t border-neutral-800 pt-4">
              <label className="text-xs font-mono text-neutral-400">
                Project tags included in Technical Stack and resume
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {projectTech.map((skill) => {
                  const normalizedSkill = skill.trim().toLowerCase();
                  const included = !excludedProjectTech.has(normalizedSkill);

                  return (
                    <label
                      key={normalizedSkill}
                      className="flex items-center gap-2 border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-300"
                    >
                      <input
                        type="checkbox"
                        checked={included}
                        onChange={(event) => {
                          const exclusions = new Map<string, string>(
                            projectSkillExclusions.map((item: string) => [item.toLowerCase(), item])
                          );
                          if (event.target.checked) exclusions.delete(normalizedSkill);
                          else exclusions.set(normalizedSkill, skill);
                          setData({ ...data, projectSkillExclusions: [...exclusions.values()] });
                        }}
                      />
                      {skill}
                    </label>
                  );
                })}
                {projectTech.length === 0 && (
                  <p className="text-sm text-neutral-500">Add tech tags to a project to manage them here.</p>
                )}
              </div>
              <p className="text-xs text-neutral-500">
                Current combined stack: {Object.values(technicalSkills).flat().join(" · ")}
              </p>
            </div>
          </div>
        )}

        {/* EXPERIENCE TAB */}
        {activeTab === "experience" && (
          <div className="space-y-6">
            <button
              onClick={() =>
                setData({
                  ...data,
                  experience: [
                    ...(data.experience || []),
                    {
                      company: "Company Name",
                      role: "Software Engineering Intern",
                      location: "Bengaluru, India",
                      period: "05/2027 – 07/2027",
                      highlights: ["Built X reducing Y by Z%."],
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-2 border border-neutral-700 hover:border-white px-3 py-1.5 text-xs font-mono text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Add Experience
            </button>

            {(data.experience || []).map((exp: any, i: number) => (
              <div key={i} className="border border-neutral-800 bg-neutral-900/20 p-5 space-y-3">
                <div className="flex justify-end items-center gap-3">
                  <button
                    type="button"
                    onClick={() => moveItem("experience", i, -1)}
                    disabled={i === 0}
                    title="Move up"
                    className="text-neutral-400 hover:text-white disabled:opacity-30 p-1"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem("experience", i, 1)}
                    disabled={i === data.experience.length - 1}
                    title="Move down"
                    className="text-neutral-400 hover:text-white disabled:opacity-30 p-1"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      setData({
                        ...data,
                        experience: data.experience.filter((_: any, idx: number) => idx !== i),
                      })
                    }
                    className="text-xs font-mono text-red-400 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Role"
                    value={exp.role}
                    onChange={(e) => {
                      const updated = [...data.experience];
                      updated[i].role = e.target.value;
                      setData({ ...data, experience: updated });
                    }}
                    className="bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-white"
                  />
                  <input
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) => {
                      const updated = [...data.experience];
                      updated[i].company = e.target.value;
                      setData({ ...data, experience: updated });
                    }}
                    className="bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-white"
                  />
                  <input
                    placeholder="Location"
                    value={exp.location}
                    onChange={(e) => {
                      const updated = [...data.experience];
                      updated[i].location = e.target.value;
                      setData({ ...data, experience: updated });
                    }}
                    className="bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs font-mono text-white"
                  />
                  <input
                    placeholder="Period"
                    value={exp.period}
                    onChange={(e) => {
                      const updated = [...data.experience];
                      updated[i].period = e.target.value;
                      setData({ ...data, experience: updated });
                    }}
                    className="bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs font-mono text-white"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Highlights (one bullet per line)"
                  value={exp.highlights.join("\n")}
                  onChange={(e) => {
                    const updated = [...data.experience];
                    updated[i].highlights = e.target.value.split("\n");
                    setData({ ...data, experience: updated });
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 p-3 text-xs text-neutral-300"
                />
              </div>
            ))}
          </div>
        )}

        {/* ACHIEVEMENTS TAB */}
        {activeTab === "achievements" && (
          <div className="space-y-4">
            <button
              onClick={() =>
                setData({
                  ...data,
                  achievements: [...(data.achievements || []), ""],
                })
              }
              className="inline-flex items-center gap-2 border border-neutral-700 hover:border-white px-3 py-1.5 text-xs font-mono text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Add Achievement
            </button>

            {(data.achievements || []).map((ach: string, i: number) => (
              <div key={i} className="flex gap-3 items-center">
                <input
                  placeholder="e.g., Global Rank 142 in Codeforces Round 990 (Div. 2)"
                  value={ach}
                  onChange={(e) => {
                    const updated = [...data.achievements];
                    updated[i] = e.target.value;
                    setData({ ...data, achievements: updated });
                  }}
                  className="flex-1 bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-white"
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveItem("achievements", i, -1)}
                    disabled={i === 0}
                    title="Move up"
                    className="text-neutral-500 hover:text-white disabled:opacity-30 p-2"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem("achievements", i, 1)}
                    disabled={i === data.achievements.length - 1}
                    title="Move down"
                    className="text-neutral-500 hover:text-white disabled:opacity-30 p-2"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setData({
                        ...data,
                        achievements: data.achievements.filter((_: any, idx: number) => idx !== i),
                      })
                    }
                    className="text-neutral-500 hover:text-red-400 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <div className="space-y-4 max-w-xl">
            {Object.entries(data.profile).map(([key, val]: [string, any]) => (
              <div key={key} className="space-y-1">
                <label className="text-xs font-mono uppercase text-neutral-500">{key}</label>
                <input
                  value={val}
                  onChange={(e) =>
                    setData({
                      ...data,
                      profile: { ...data.profile, [key]: e.target.value },
                    })
                  }
                  className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-white"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
