import portfolioData from "@/data/portfolio.json";
import { ResumeDownloadButton } from "@/components/ResumeDownloadButton";
import { ArrowUpRight } from "lucide-react";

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
          <div className="grid grid-cols-1 gap-4">
            {projects.map((project, i) => (
              <article
                key={i}
                className="group border border-neutral-800/80 bg-neutral-900/20 hover:border-neutral-700 p-5 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-medium text-white">{project.title}</h3>
                      <span className="text-xs font-mono text-neutral-500">
                        {project.period}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-400 mt-1.5 leading-relaxed">
                      {project.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono text-neutral-300 hover:text-white"
                      >
                        Demo <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono text-neutral-300 hover:text-white"
                      >
                        Code <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono px-2 py-0.5 bg-neutral-900 border border-neutral-800 text-neutral-400"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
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