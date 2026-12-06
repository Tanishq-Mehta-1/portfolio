import portfolioData from "@/data/portfolio.json";
import { ResumeDownloadButton } from "@/components/ResumeDownloadButton";
import { ArrowUpRight } from "lucide-react";
import { ProjectCards } from "@/components/ProjectCards";

export default function Home() {
  const { profile, news, projects, skills, education } = portfolioData;

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 selection:bg-neutral-200 selection:text-neutral-950">
      <div className="max-w-3xl mx-auto px-6 py-16 space-y-16">
        {/* Header / Bio */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                {profile.name}
              </h1>
              <p className="text-sm font-mono text-neutral-400 mt-0.5">
                {profile.role}
              </p>
            </div>
            <ResumeDownloadButton data={portfolioData} />
          </div>

          <p className="text-sm text-neutral-400 leading-relaxed max-w-2xl">
            {profile.tagline}
          </p>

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
            <a href="/admin" className="hover:text-white transition-colors ml-auto text-neutral-600">
              /admin
            </a>
          </div>
        </header>

        {/* Recent Updates / News */}
        <section className="space-y-4">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
            Recent Updates
          </h2>
          <div className="space-y-2.5 border-l border-neutral-800 pl-4">
            {news.map((item, i) => (
              <div key={i} className="text-sm flex flex-col sm:flex-row sm:gap-4">
                <span className="font-mono text-xs text-neutral-500 shrink-0 pt-0.5">
                  {item.date}
                </span>
                <span className="text-neutral-300">{item.content}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Experience (Auto-appears once populated) */}
        {(portfolioData as any).experience?.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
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
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
            Selected Engineering Work
          </h2>
         <ProjectCards projects={projects} />
        </section>

        {/* Achievements (Auto-appears once populated) */}
        {(portfolioData as any).achievements?.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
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
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
            Technical Stack
          </h2>
          <div className="space-y-2.5 text-sm">
            {Object.entries(skills).map(([category, items]) => (
              <div key={category} className="flex flex-col sm:flex-row sm:gap-4">
                <span className="font-mono text-xs text-neutral-500 sm:w-44 shrink-0 pt-0.5">
                  {category}
                </span>
                <span className="text-neutral-300">{items.join(" · ")}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Education */}
        <section className="space-y-4 border-t border-neutral-900 pt-10">
          <h2 className="text-xs font-mono uppercase tracking-wider text-neutral-500">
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