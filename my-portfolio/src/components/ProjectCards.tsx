"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";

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

const BASE_PATH = process.env.NODE_ENV === "production" ? "/portfolio" : "";

function resolveImageSrc(src?: string) {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
    return src;
  }
  const normalized = src.startsWith("/") ? src : `/${src}`;
  return `${BASE_PATH}${normalized}`;
}

function extractDominantRgb(img: HTMLImageElement): [number, number, number] | null {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, 16, 16);
    const { data } = ctx.getImageData(0, 0, 16, 16);
    let r = 0;
    let g = 0;
    let b = 0;
    const count = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
    }
    // Darken slightly so white text remains crisp and legible
    const darken = 0.45;
    return [
      Math.round((r / count) * darken),
      Math.round((g / count) * darken),
      Math.round((b / count) * darken),
    ];
  } catch {
    return null;
  }
}

export function ProjectCards({ projects }: { projects: Project[] }) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [tintColors, setTintColors] = useState<Record<string, [number, number, number]>>({});

  useEffect(() => {
    if (!selectedProject) {
      setModalVisible(false);
      return;
    }
    const frame = requestAnimationFrame(() => setModalVisible(true));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProject]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
        {projects.map((project) => {
          const imgSrc = resolveImageSrc(project.imageUrl);

          return (
            <article
              key={project.title}
              onMouseMove={handleMouseMove}
              onClick={() => setSelectedProject(project)}
              className={`group relative cursor-pointer rounded-xl border border-neutral-800/80 bg-[#111113] hover:border-neutral-600/80 hover:-translate-y-1 hover:shadow-[0_10px_30px_-15px_rgba(0,0,0,0.7)] transition-all duration-300 ease-out overflow-hidden flex flex-col transform-gpu ${
                imgSrc ? "min-h-[280px]" : ""
              }`}
            >
            {/* Subtle Mouse-Tracking Radial Spotlight */}
            <div
              className="pointer-events-none absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
              style={{
                background:
                  "radial-gradient(450px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255, 255, 255, 0.055), transparent 40%)",
              }}
            />

            {/* Full-Card Background Image */}
            {imgSrc && (
              <>
                <img
                  src={imgSrc}
                  alt={project.title}
                  onLoad={(e) => {
                    const rgb = extractDominantRgb(e.currentTarget);
                    if (rgb) {
                      setTintColors((prev) => ({ ...prev, [project.title]: rgb }));
                    }
                  }}
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04] transform-gpu"
                />
                <div
                  className="pointer-events-none absolute inset-0 transition-colors duration-500"
                  style={{
                    background: tintColors[project.title]
                      ? `linear-gradient(to top, rgba(${tintColors[project.title].join(",")}, 0.95) 0%, rgba(${tintColors[project.title].join(",")}, 0.72) 48%, rgba(${tintColors[project.title].join(",")}, 0.22) 100%)`
                      : "linear-gradient(to top, rgba(17,17,19,0.95) 0%, rgba(17,17,19,0.85) 50%, rgba(17,17,19,0.3) 100%)",
                  }}
                />
                <span className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-neutral-950/75 backdrop-blur-md border border-white/10 text-neutral-300">
                  {project.period}
                </span>
              </>
            )}

            {/* Card Content */}
            <div
              className={`relative z-10 p-5 flex-1 flex flex-col space-y-4 ${
                imgSrc ? "justify-end pt-24" : "justify-between"
              }`}
            >
              <div>
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-neutral-100 group-hover:text-white transition-colors">
                      {project.title}
                    </h3>
                    {!imgSrc && (
                      <span className="text-[11px] font-mono text-neutral-500 block mt-0.5">
                        {project.period}
                      </span>
                    )}
                  </div>

                  <span className="p-1 rounded-md text-neutral-500 group-hover:text-neutral-200 group-hover:bg-white/5 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                {/* Summary */}
                <p className="text-sm text-neutral-400 mt-2 leading-relaxed">
                  {project.summary}
                </p>
              </div>

              {/* Tech Tags Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-neutral-950/90 border border-neutral-800/90 text-neutral-400 group-hover:border-neutral-700/90 transition-colors"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <span className="text-[10px] font-mono text-neutral-600 group-hover:text-neutral-400 transition-colors">
                  Details
                </span>
              </div>
            </div>
          </article>
        );
      })}
      </div>

      {/* Apple-Glass Project Modal */}
      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-md transition-opacity duration-300 ease-out ${
            modalVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-xl max-h-[90vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-2xl border border-white/15 bg-neutral-900/70 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/10 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              modalVisible ? "scale-100 opacity-100" : "scale-90 opacity-0"
            }`}
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
              className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-full bg-black/40 hover:bg-black/60 border border-white/15 text-neutral-300 hover:text-white backdrop-blur-md transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {resolveImageSrc(selectedProject.imageUrl) && (
              <div className="relative w-full h-52 sm:h-64 overflow-hidden bg-neutral-950">
                <img
                  src={resolveImageSrc(selectedProject.imageUrl)}
                  alt={selectedProject.title}
                  className="w-full h-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-neutral-900/90 via-neutral-900/40 to-transparent" />
              </div>
            )}

            <div className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-3 pr-8">
                  <h3 className="text-lg font-semibold tracking-tight text-white">
                    {selectedProject.title}
                  </h3>
                </div>
                <span className="text-xs font-mono text-neutral-400 block mt-0.5">
                  {selectedProject.period}
                </span>
                <p className="text-sm text-neutral-300 mt-3 leading-relaxed">
                  {selectedProject.summary}
                </p>
              </div>

              {selectedProject.highlights.length > 0 && (
                <ul className="space-y-2 text-sm text-neutral-200 pt-3 border-t border-white/10">
                  {selectedProject.highlights.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="text-neutral-400 font-mono text-xs mt-1 select-none">
                        ▹
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap gap-1.5 pt-2">
                {selectedProject.tech.map((t) => (
                  <span
                    key={t}
                    className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-neutral-300"
                  >
                    {t}
                  </span>
                ))}
              </div>

              {(selectedProject.repoUrl || selectedProject.demoUrl) && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {selectedProject.repoUrl && (
                    <a
                      href={selectedProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-mono font-medium transition-colors"
                    >
                      GitHub <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {selectedProject.demoUrl && (
                    <a
                      href={selectedProject.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/20 hover:border-white/40 bg-white/5 text-neutral-100 hover:text-white text-xs font-mono transition-colors"
                    >
                      Live Demo <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}