"use client";

import React, { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";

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
    // Convert github.com/.../blob/...?raw=true to direct raw.githubusercontent.com (supports CORS)
    const ghBlobMatch = src.match(
        /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/([^?]+)(?:\?raw=true)?$/
    );
    if (ghBlobMatch) {
        const [, owner, repo, path] = ghBlobMatch;
        return `https://raw.githubusercontent.com/${owner}/${repo}/${path}`;
    }
    if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
        return src;
    }
    const normalized = src.startsWith("/") ? src : `/${src}`;
    return `${BASE_PATH}${normalized}`;
}

interface CardPalette {
    solid: [number, number, number];
    glow: [number, number, number];
}

function extractCardPalette(img: HTMLImageElement): CardPalette | null {
    try {
        const canvas = document.createElement("canvas");
        canvas.width = 24;
        canvas.height = 24;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;

        ctx.drawImage(img, 0, 0, 24, 24);
        const { data } = ctx.getImageData(0, 0, 24, 24);

        let r = 0, g = 0, b = 0, weightSum = 0;
        for (let i = 0; i < data.length; i += 4) {
            const pr = data[i], pg = data[i + 1], pb = data[i + 2];
            const max = Math.max(pr, pg, pb);
            const min = Math.min(pr, pg, pb);
            const sat = max === 0 ? 0 : (max - min) / max;
            // Weight vibrant pixels higher so dark pixels don't wash the palette out to gray
            const weight = 0.15 + sat * 2.5;
            r += pr * weight;
            g += pg * weight;
            b += pb * weight;
            weightSum += weight;
        }

        const avgR = r / weightSum;
        const avgG = g / weightSum;
        const avgB = b / weightSum;

        return {
            solid: [
                Math.round(avgR * 0.34),
                Math.round(avgG * 0.34),
                Math.round(avgB * 0.34),
            ],
            glow: [
                Math.round(avgR * 0.68),
                Math.round(avgG * 0.68),
                Math.round(avgB * 0.68),
            ],
        };
    } catch {
        return null;
    }
}

export function ProjectCards({ projects }: { projects: Project[] }) {
    const [expandedTitle, setExpandedTitle] = useState<string | null>(null);
    const [tintColors, setTintColors] = useState<Record<string, CardPalette>>({});

    const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
        e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
    };

    const columns = [
        projects.filter((_, i) => i % 2 === 0),
        projects.filter((_, i) => i % 2 === 1),
    ];

    const renderCard = (project: Project) => {
        const isExpanded = expandedTitle === project.title;
        const imgSrc = resolveImageSrc(project.imageUrl);
        const palette = tintColors[project.title];
        const isCorsSafe =
            !imgSrc.startsWith("http") || imgSrc.startsWith("https://raw.githubusercontent.com/");

        const handleImageReady = (img: HTMLImageElement | null) => {
            if (!img || !img.complete || img.naturalWidth === 0 || tintColors[project.title]) return;
            const extracted = extractCardPalette(img);
            if (extracted) {
                setTintColors((prev) => ({ ...prev, [project.title]: extracted }));
            }
        };

        return (
            // Full-Card Background Color + Glow (runs smoothly from top to bottom) 
            < article
                key={project.title}
                onMouseMove={handleMouseMove}
                onClick={() => setExpandedTitle(isExpanded ? null : project.title)
                }
                className={`group relative cursor-pointer rounded-xl border bg-[#111113] transition-all duration-300 ease-out overflow-hidden flex flex-col transform-gpu ${imgSrc ? "min-h-[280px]" : ""
                    } ${isExpanded
                        ? "border-neutral-600/90 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.8)]"
                        : "border-neutral-800/80 hover:border-neutral-600/80 hover:-translate-y-1 hover:shadow-[0_10px_30px_-15px_rgba(0,0,0,0.7)]"
                    }`}
                style={
                    imgSrc && palette
                        ? {
                            backgroundColor: `rgb(${palette.solid.join(",")})`,
                            backgroundImage: `radial-gradient(140% 90% at 50% 100%, rgba(${palette.glow.join(",")}, 0.5) 0%, rgb(${palette.solid.join(",")}) 75%)`,
                        }
                        : undefined
                }
            >
                {/* Subtle Mouse-Tracking Radial Spotlight */}
                < div
                    className="pointer-events-none absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                    style={{
                        background:
                            "radial-gradient(450px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255, 255, 255, 0.055), transparent 40%)",
                    }}
                />

                {/* Fixed-Height Top Background Image with smooth alpha mask */}
                {imgSrc && (
                    <>
                        <div
                            className="pointer-events-none absolute top-0 inset-x-0 h-[280px] overflow-hidden"
                            style={{
                                maskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 100%)",
                                WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 100%)",
                            }}
                        >
                            <img
                                ref={handleImageReady}
                                src={imgSrc}
                                alt={project.title}
                                crossOrigin={isCorsSafe ? "anonymous" : undefined}
                                onLoad={(e) => handleImageReady(e.currentTarget)}
                                className="w-full h-full object-cover object-center"
                            />
                        </div>
                        <span className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-neutral-950/75 backdrop-blur-md border border-white/10 text-neutral-300">
                            {project.period}
                        </span>
                    </>
                )}

                {/* Card Content */}
                <div
                    className={`relative z-10 p-5 flex-1 flex flex-col space-y-4 ${imgSrc ? "justify-end pt-24" : "justify-between"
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

                            <span
                                className={`p-1 rounded-md text-neutral-500 group-hover:text-neutral-200 group-hover:bg-white/5 transition-all duration-300 ${isExpanded ? "rotate-180 text-neutral-200 bg-white/5" : ""
                                    }`}
                            >
                                <ChevronDown className="w-4 h-4" />
                            </span>
                        </div>

                        {/* Summary */}
                        <p className="text-sm text-neutral-300 mt-2 leading-relaxed">
                            {project.summary}
                        </p>

                        {/* Smooth CSS Grid Accordion for Expanded Details */}
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-default ${isExpanded
                                ? "grid-rows-[1fr] opacity-100 mt-3"
                                : "grid-rows-[0fr] opacity-0 mt-0 pointer-events-none"
                                }`}
                        >
                            <div className="overflow-hidden min-h-0">
                                <div className="pt-3 border-t border-white/15 space-y-3">
                                    <ul className="space-y-1.5 text-xs text-neutral-100">
                                        {project.highlights.map((bullet, idx) => (
                                            <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                                                <span className="text-neutral-300 font-mono text-xs mt-0.5 select-none">
                                                    ▹
                                                </span>
                                                <span>{bullet}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    {(project.repoUrl || project.demoUrl) && (
                                        <div className="flex flex-wrap items-center gap-3 pt-1">
                                            {project.repoUrl && (
                                                <a
                                                    href={project.repoUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-mono font-medium transition-colors"
                                                >
                                                    GitHub <ArrowUpRight className="w-3.5 h-3.5" />
                                                </a>
                                            )}
                                            {project.demoUrl && (
                                                <a
                                                    href={project.demoUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 hover:border-white/40 bg-white/5 text-neutral-100 hover:text-white text-xs font-mono transition-colors"
                                                >
                                                    Live Demo <ArrowUpRight className="w-3.5 h-3.5" />
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tech Tags Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                            {project.tech.map((t) => (
                                <span
                                    key={t}
                                    className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-neutral-950/75 border border-white/10 text-neutral-300 group-hover:border-white/20 transition-colors"
                                >
                                    {t}
                                </span>
                            ))}
                        </div>

                        {!isExpanded && (
                            <span className="text-[10px] font-mono text-neutral-400 group-hover:text-neutral-200 transition-colors">
                                Details
                            </span>
                        )}
                    </div>
                </div>
            </article >
        );
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
            {columns.map((col, colIdx) => (
                <div key={colIdx} className="flex flex-col gap-5">
                    {col.map(renderCard)}
                </div>
            ))}
        </div>
    );
}