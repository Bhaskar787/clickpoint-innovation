"use client";

import { ShieldAlert, RefreshCw, ExternalLink, ArrowRight } from "lucide-react";
import { SHOWCASE_PROJECTS } from "@/data/showcase-projects";

interface BrowserErrorStateProps {
  url: string;
  onRetry: () => void;
  onSelectProject?: (url: string) => void;
  projects?: { id: string; name: string; liveUrl: string }[];
  reason?: string;
}

export function BrowserErrorState({
  url,
  onRetry,
  onSelectProject,
  projects,
  reason,
}: BrowserErrorStateProps) {
  const altProjects = (projects && projects.length > 0 ? projects : SHOWCASE_PROJECTS)
    .filter((p) => p.liveUrl !== url)
    .slice(0, 3);
  const displayHost = (() => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  })();

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-[#070b16] text-slate-800 dark:text-slate-200 select-none overflow-y-auto">
      {/* Safari-Inspired Protection Card */}
      <div className="w-full max-w-md p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#0e1426] border border-slate-200/80 dark:border-white/10 shadow-2xl flex flex-col items-center text-center space-y-4">
        
        {/* Shield Icon with Radiant Glow */}
        <div className="relative flex items-center justify-center h-14 w-14 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 text-amber-600 dark:text-amber-400">
          <ShieldAlert className="h-7 w-7" />
          <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-lg pointer-events-none" />
        </div>

        {/* Headline & Domain */}
        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            Embedding Protected
          </h3>
          <p className="text-xs font-mono text-violet-600 dark:text-violet-400 font-medium">
            {displayHost}
          </p>
        </div>

        {/* Clear Security Explanation */}
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
          {reason === "unreachable" || reason === "timeout" ? (
            <>This website could not be reached right now. It may be offline or the URL may be wrong.</>
          ) : (
            <>
              This website sends <span className="font-semibold text-slate-800 dark:text-slate-300">X-Frame-Options</span> or <span className="font-semibold text-slate-800 dark:text-slate-300">CSP frame-ancestors</span> headers that stop it from being shown inside another page.
            </>
          )}
        </p>

        {/* Action Buttons: Try Again & Open in New Tab */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 w-full">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-white/10 dark:hover:bg-white/15 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 transition-colors shadow-2xs cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 hover:bg-violet-700 text-white transition-all shadow-xs cursor-pointer"
          >
            <span>Open in New Tab</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Quick Switch to Alternative Verified Projects */}
        {onSelectProject && (
          <div className="pt-3 w-full border-t border-slate-100 dark:border-slate-800/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Explore Alternative Projects
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {altProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProject(p.liveUrl)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-50 hover:bg-violet-50 dark:bg-white/[0.04] dark:hover:bg-violet-500/10 text-slate-700 dark:text-slate-300 hover:text-violet-700 dark:hover:text-violet-300 border border-slate-200/60 dark:border-white/5 transition-colors cursor-pointer"
                >
                  <span>{p.name.split(" ")[0]}</span>
                  <ArrowRight className="h-2.5 w-2.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}