import Link from "next/link";
import portfolioData from "@/data/portfolio.json";
// import tmLogo from "./TM_white.png";
import { ResumeDownloadButton } from "@/components/ResumeDownloadButton";
import { ArrowUpRight } from "lucide-react";
import { ProjectCards } from "@/components/ProjectCards";

export default function Home() {
  const { profile, news, projects, skills, education } = portfolioData;

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 selection:bg-neutral-200 selection:text-neutral-950">
      <div className="max-w-5xl mx-auto px-6 py-16 space-y-16">

        {/* Header / Bio */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {/* <img
                src={tmLogo.src}
                alt="TM"
                className="h-9 w-auto object-contain opacity-90"
              /> */}
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-white">
                  {profile.name}
                </h1>
                <p className="text-sm font-mono text-neutral-400 mt-0.5">
                  {profile.role}

                </p><p className="text-sm font-mono text-neutral-400 mt-0.5">
                  {profile.tagline}

                </p>
              </div>
            </div>
            <ResumeDownloadButton data={portfolioData} />
          </div>

          <div className="flex flex-wrap gap-5 pt-1 text-xs font-mono text-neutral-400">
            <a href={`mailto:${profile.email}`} className="hover:text-white transition-colors">
              Email
            </a>
            <a href={`https://${profile.github}`} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
              GitHub ↗
            </a>
            <a href={`https://${profile.linkedin}`} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
              LinkedIn ↗
            </a>
            <Link href="/admin" className="hover:text-white transition-colors ml-auto text-neutral-600">
              /admin
            </Link>
          </div>
        </header>

        {/* Currently / What I've Been Doing */}
        {news.length > 0 && (
          <section className="rounded-xl border border-neutral-800/80 bg-[#111113] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400/90" />
              <h2 className="text-xl font-mono uppercase tracking-wider text-neutral-400">
                Currently
              </h2>
            </div>
            <div className="space-y-2">
              {(news as { date: string; content: string }[]).map((item, i) => (
                <div key={i} className="text-sm flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
                  <span className="font-mono text-xs text-neutral-500 shrink-0">
                    {item.date}
                  </span>
                  <span className="text-neutral-300">{item.content}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience (Auto-appears once populated) */}
        {(portfolioData as any).experience?.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-xl font-mono uppercase tracking-wider text-neutral-500">
              Experience
            </h2>
            <div className="space-y-4">
              {(portfolioData as any).experience.map((exp: any, i: number) => (
                <div key={i} className="border-l border-neutral-800 pl-4 space-y-1">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="font-medium text-white">
                      {exp.role} <span className="text-neutral-400">· {exp.company}</span>
                    </h3>
                    <span className="text-xs font-mono text-neutral-500">{exp.period}</span>
                  </div>
                  <ul className="list-disc list-inside text-sm text-neutral-400 space-y-1 pt-1">
                    {exp.highlights.map((h: string, idx: number) => (
                      <li key={idx}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        <section className="space-y-6">
          <h2 className="text-xl font-mono uppercase tracking-wider text-neutral-500">
            Projects
          </h2>
          <ProjectCards projects={projects.filter((p: any) => p.visible !== false)} />
        </section>

        {/* Achievements (Auto-appears once populated) */}
        {(portfolioData as any).achievements?.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-mono uppercase tracking-wider text-neutral-500">
              Achievements
            </h2>
            <ul className="space-y-2 text-sm text-neutral-300 border-l border-neutral-800 pl-4">
              {(portfolioData as any).achievements.map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Technical Skills */}
        <section className="space-y-4">
          <h2 className="text-xl font-mono uppercase tracking-wider text-neutral-500">
            Technical Stack
          </h2>
          <div className="space-y-2.5 text-sm">
            {[
              { label: "Languages", key: "Languages" },
              { label: "Frameworks", key: "Frameworks / Libraries" },
              { label: "Developer Tools", key: "Developer Tools" },
            ]
              .filter(({ key }) => Array.isArray((skills as Record<string, string[]>)[key]))
              .map(({ label, key }) => (
                <div key={key} className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="font-mono text-xs text-neutral-500 sm:w-44 shrink-0 pt-0.5">
                    {label}
                  </span>
                  <span className="text-neutral-300">
                    {(skills as Record<string, string[]>)[key].join(" · ")}
                  </span>
                </div>
              ))}
          </div>
        </section>

        {/* Education */}
        <section className="space-y-4 border-t border-neutral-900 pt-10">
          <h2 className="text-xl font-mono uppercase tracking-wider text-neutral-500">
            Education
          </h2>
          <div className="space-y-3">
            {education.map((edu, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:justify-between text-sm">
                <div>
                  <p className="text-neutral-200 font-medium">{edu.institution}</p>
                  <p className="text-neutral-400 text-xs mt-0.5">{edu.degree}</p>
                </div>
                <span className="font-mono text-xs text-neutral-500 mt-1 sm:mt-0">
                  {edu.period}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}