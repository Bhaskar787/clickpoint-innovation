"use client";

import { SHOWCASE_PROJECTS, ShowcaseProject } from "@/data/showcase-projects";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface LiveProjectListProps {
  activeProject: ShowcaseProject;
  onSelectProject: (project: ShowcaseProject) => void;
  projects?: ShowcaseProject[];
  title?: string;
  className?: string;
  /** "Explore more" button under the list (label + link are managed in the admin dashboard) */
  action?: { label: string; href: string; openInNewTab?: boolean } | null;
}

export function LiveProjectList({
  activeProject,
  onSelectProject,
  projects,
  title = "Deployed Systems",
  className,
  action,
}: LiveProjectListProps) {
  const displayProjects = projects && projects.length > 0 ? projects : SHOWCASE_PROJECTS;

  return (
    <div className={cn("flex flex-col space-y-3.5 select-none", className)}>
      <div className="flex items-center gap-2 pb-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <span className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
      </div>

      <div className="space-y-3">
        {displayProjects.map((project) => {
          const isActive = activeProject.id === project.id;
          const displayDomain =
            project.displayUrl ||
            project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="group block w-full text-left cursor-pointer transition-all duration-150"
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-all duration-200 shrink-0",
                    isActive
                      ? "bg-violet-600 dark:bg-violet-400 scale-125 ring-2 ring-violet-500/30"
                      : "bg-slate-300 dark:bg-slate-600 group-hover:bg-violet-400"
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-semibold transition-colors duration-150",
                    isActive
                      ? "text-violet-600 dark:text-violet-400"
                      : "text-slate-800 dark:text-slate-200 group-hover:text-violet-600 dark:group-hover:text-violet-300"
                  )}
                >
                  {project.name}
                </span>
              </div>

              <div className="pl-3.5 mt-0.5 flex items-center gap-1">
                <span
                  className={cn(
                    "font-mono text-[11.5px] underline underline-offset-2 transition-colors",
                    isActive
                      ? "text-violet-600 dark:text-violet-300 decoration-violet-500/60"
                      : "text-slate-500 dark:text-slate-400 group-hover:text-violet-600 dark:group-hover:text-violet-300 decoration-slate-300 dark:decoration-slate-700 group-hover:decoration-violet-500"
                  )}
                >
                  {displayDomain}
                </span>
                <ArrowUpRight
                  className={cn(
                    "h-3 w-3 transition-all",
                    isActive
                      ? "text-violet-500 opacity-100"
                      : "text-slate-400 dark:text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-violet-500"
                  )}
                />
              </div>
            </button>
          );
        })}
      </div>

      {action && action.label && action.href && (
        <ExploreMoreLink action={action} />
      )}
    </div>
  );
}

function ExploreMoreLink({ action }: { action: { label: string; href: string; openInNewTab?: boolean } }) {
  const href = action.href.trim();
  const isExternal = /^(https?:)?\/\//i.test(href) || /^(mailto|tel):/i.test(href);
  const newTab = !!action.openInNewTab;
  // Plain text link: no box, no border (not even on hover). Hover only deepens the colour and nudges the arrow.
  const className =
    "group/explore mt-1 inline-flex w-fit items-center gap-1.5 text-[14px] font-semibold text-violet-700 transition-colors hover:text-violet-900 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 dark:text-violet-300 dark:hover:text-white";
  const content = (
    <>
      {action.label}
      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/explore:translate-x-0.5" />
    </>
  );

  if (isExternal || newTab) {
    return (
      <a
        href={href}
        className={className}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noopener noreferrer" : undefined}
      >
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}