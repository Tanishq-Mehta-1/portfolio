"use client";

import React, { useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";

export interface Project {
  title: string;
  tech: string[];
  period: string;
  summary: string;
  highlights: string[];
  demoUrl?: string;
  repoUrl?: string;
  imageUrl?: string;
  featuredInResume?: boolean;
}

export function ProjectCards({ projects }: { projects: Project[] }) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {projects.map((project, i) => {
        const isExpanded = expandedIndex === i;

        return (
          <article
            key={i}
            onClick={() => setExpandedIndex(isExpanded ? null : i)}
            className={`group cursor-pointer border transition-all duration-200 overflow-hidden flex flex-col ${
              isExpanded
                ? "sm:col-span-2 border-neutral-500 bg-neutral-900/50"
                : "border-neutral-800/80 bg-neutral-900/20 hover:border-neutral-600 hover:-translate-y-0.5"
            }`}
          >
            {/* Cover Image (renders if imageUrl exists) */}
            {project.imageUrl && (
              <div
                className={`w-full overflow-hidden border-b border-neutral-800/80 bg-neutral-950 transition-all duration-300 ${
                  isExpanded ? "h-56 sm:h-72" : "h-36"
                }`}
              >
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            )}

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-white group-hover:text-neutral-100">
                      {project.title}
                    </h3>
                    <span className="text-[11px] font-mono text-neutral-500 block mt-0.5">
                      {project.period}
                    </span>
                  </div>
                  <span className="text-neutral-500 group-hover:text-neutral-300 mt-0.5">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </div>

                <p className="text-sm text-neutral-400 mt-2 leading-relaxed">
                  {project.summary}
                </p>

                {/* Expanded Technical Bullets & Links */}
                {isExpanded && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 pt-4 border-t border-neutral-800 space-y-4 cursor-default"
                  >
                    <ul className="space-y-2 text-sm text-neutral-300 list-disc list-inside">
                      {project.highlights.map((bullet, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {bullet}
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center gap-4 pt-1">
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono text-white hover:underline"
                        >
                          GitHub <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono text-white hover:underline"
                        >
                          Live Demo <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Tech Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="text-[11px] font-mono px-2 py-0.5 bg-neutral-900 border border-neutral-800 text-neutral-400"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}