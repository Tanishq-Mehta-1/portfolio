"use client";

import React, { useState } from "react";
import initialData from "@/data/portfolio.json";
import { ResumeDownloadButton } from "@/components/ResumeDownloadButton";
import { Plus, Trash2, Save, ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";

type Tab = "projects" | "news" | "skills" | "experience" | "achievements" | "profile";

export default function AdminDashboard() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("projects");
 const [data, setData] = useState<any>({
    ...initialData,
    experience: initialData.experience || [],
    achievements: initialData.achievements || [],
  });
  const [status, setStatus] = useState<{ type: "idle" | "saving" | "ok" | "err"; msg?: string }>({
    type: "idle",
  });

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setVerifying(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, verifyOnly: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Invalid password");
      setUnlocked(true);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  const handlePublish = async () => {
    setStatus({ type: "saving", msg: "Publishing..." });
    try {
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, data }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to publish");
      setStatus({ type: "ok", msg: json.message });
    } catch (e: any) {
      setStatus({ type: "err", msg: e.message });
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
            placeholder="Enter ADMIN_PASSWORD"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-neutral-600"
            autoFocus
          />
          {authError && (
            <p className="text-xs font-mono text-red-400">{authError}</p>
          )}
          <button
            type="submit"
            disabled={verifying || !password.trim()}
            className="w-full bg-neutral-100 text-neutral-950 hover:bg-white disabled:opacity-50 py-2 text-xs font-mono font-medium transition-colors"
          >
            {verifying ? "Verifying..." : "Unlock Dashboard"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 pb-20">
      {/* Top Bar */}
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
        {/* Navigation Tabs */}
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
                    placeholder="Period (e.g. 10/2026 – Present)"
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
                </div>

                <input
                  placeholder="Tech Stack (comma separated: Go, Concurrency, Linux)"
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
                  placeholder="Website Card Summary (1-2 sentences)"
                  value={proj.summary}
                  onChange={(e) => {
                    const updated = [...data.projects];
                    updated[i].summary = e.target.value;
                    setData({ ...data, projects: updated });
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm text-neutral-300"
                />

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-neutral-500">
                    ATS Resume Bullets (one bullet per line)
                  </label>
                  <textarea
                    rows={3}
                    value={proj.highlights.join("\n")}
                    onChange={(e) => {
                      const updated = [...data.projects];
                      updated[i].highlights = e.target.value.split("\n");
                      setData({ ...data, projects: updated });
                    }}
                    className="w-full bg-neutral-950 border border-neutral-800 p-3 text-xs text-neutral-300 leading-relaxed"
                  />
                </div>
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
                <div className="flex justify-end">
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