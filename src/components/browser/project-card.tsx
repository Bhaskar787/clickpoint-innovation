"use client";

import { ExternalLink, CheckCircle2, ArrowUpRight } from "lucide-react";
import { ShowcaseProject } from "@/data/showcase-projects";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: ShowcaseProject;
  index: number;
  isActive: boolean;
  onSelect: (project: ShowcaseProject) => void;
}

export function ProjectCard({
  project,
  index,
  isActive,
  onSelect,
}: ProjectCardProps) {
  const indexStr = String(index + 1).padStart(2, "0");

  return (
    <button
      type="button"
      onClick={() => onSelect(project)}
      className={cn(
        "group relative w-full text-left p-3.5 sm:p-4 rounded-xl transition-all duration-200 cursor-pointer select-none",
        "border",
        isActive
          ? "bg-white dark:bg-[#0f1528] border-violet-500/80 dark:border-violet-500/60 shadow-lg shadow-violet-500/10 ring-2 ring-violet-500/30"
          : "bg-white/70 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.07] hover:border-violet-300 dark:hover:border-violet-500/40 shadow-xs"
      )}
    >
      {/* Active Left Indicator Bar */}
      {isActive && (
        <div className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b from-violet-600 to-indigo-600 shadow-[0_0_8px_rgba(124,58,237,0.5)]" />
      )}

      <div className="flex items-start justify-between gap-3">
        {/* Project Number & Category Badge */}
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-[11px] font-mono font-bold tracking-wider",
              isActive
                ? "text-violet-600 dark:text-violet-400"
                : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
            )}
          >
            {indexStr}
          </span>
          <span className="inline-block px-2 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-white/5">
            {project.category}
          </span>
        </div>

        {/* Status Indicator (LIVE / DEMO) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="relative flex h-2 w-2">
            {isActive && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span
              className={cn(
                "relative inline-flex rounded-full h-2 w-2",
                project.status === "live" ? "bg-emerald-500" : "bg-amber-500"
              )}
            />
          </span>
          <span className="text-[10px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400">
            {project.status === "live" ? "Live" : "Demo"}
          </span>
        </div>
      </div>

      {/* Project Title & Subtitle */}
      <div className="mt-2 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <h4
            className={cn(
              "text-sm font-bold tracking-tight transition-colors line-clamp-1",
              isActive
                ? "text-slate-900 dark:text-white"
                : "text-slate-800 dark:text-slate-100 group-hover:text-violet-600 dark:group-hover:text-violet-400"
            )}
          >
            {project.name}
          </h4>
          <ArrowUpRight
            className={cn(
              "h-3.5 w-3.5 shrink-0 transition-transform duration-200",
              isActive
                ? "text-violet-600 dark:text-violet-400 translate-x-0.5 -translate-y-0.5"
                : "text-slate-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            )}
          />
        </div>
        <p className="text-[11.5px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {project.description}
        </p>
      </div>

      {/* Tags / Metrics Preview */}
      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
        <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500 font-mono truncate max-w-[180px]">
          <span className="truncate">
            {project.liveUrl.replace(/^https?:\/\//, "")}
          </span>
        </div>

        {project.metrics && project.metrics[0] && (
          <span className="font-semibold text-violet-600 dark:text-violet-400">
            {project.metrics[0].value}
          </span>
        )}
      </div>
    </button>
  );
}
