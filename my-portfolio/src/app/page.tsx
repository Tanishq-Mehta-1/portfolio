import Link from "next/link";
import portfolioData from "@/data/portfolio.json";
// import tmLogo from "./TM_white.png";
import { ResumeDownloadButton } from "@/components/ResumeDownloadButton";
import { ArrowUpRight } from "lucide-react";
import { ProjectCards } from "@/components/ProjectCards";
import { AdminTrigger } from "@/components/AdminTrigger";
import { getSkillsWithProjectTech } from "@/lib/projectSkills";

export default function Home() {
    const { profile, news, projects, skills, education } = portfolioData;
    const technicalSkills = getSkillsWithProjectTech(
        skills,
        projects,
        portfolioData.projectSkillExclusions
    );

    return (
        <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 selection:bg-neutral-200 selection:text-neutral-950">
            <div className="max-w-5xl mx-auto px-6 py-16 space-y-16">

                {/* Header / Bio */}
                <header className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div>
                                <h1 className="text-2xl font-semibold tracking-tight text-white">
                                    <AdminTrigger>{profile.name}</AdminTrigger>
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

                    <div className="flex items-center gap-4 text-neutral-400">
                        {/* Email */}
                        <a
                            href={`mailto:https://${profile.email}`}
                            aria-label="Email"
                            title="Email"
                            className="hover:text-white transition-colors"
                        >
                            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="20" height="16" x="2" y="4" rx="2" />
                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                        </a>

                        {/* GitHub */}
                        <a
                            href={`https://${profile.github}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="GitHub"
                            title="GitHub"
                            className="hover:text-white transition-colors"
                        >
                            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                            </svg>
                        </a>

                        {/* LinkedIn */}
                        <a
                            href={`https://${profile.linkedin}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="LinkedIn"
                            title="LinkedIn"
                            className="hover:text-white transition-colors"
                        >
                            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                            </svg>
                        </a>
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
                            { label: "Frameworks / Libraries", key: "Frameworks / Libraries" },
                            { label: "Systems / Technologies", key: "Systems / Technologies" },
                            { label: "Developer Tools", key: "Developer Tools" },
                            { label: "Core Concepts", key: "Core Concepts" },
                        ]
                            .filter(({ key }) => Array.isArray(technicalSkills[key]))
                            .map(({ label, key }) => (
                                <div key={key} className="flex flex-col sm:flex-row sm:gap-4">
                                    <span className="font-mono text-xs text-neutral-500 sm:w-44 shrink-0 pt-0.5">
                                        {label}
                                    </span>
                                    <span className="text-neutral-300">
                                        {technicalSkills[key].join(" · ")}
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
