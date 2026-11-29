"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

interface BrowserLoadingStateProps {
  progress?: number;
  isLoading: boolean;
  targetUrl?: string;
}

export function BrowserLoadingState({
  progress = 65,
  isLoading,
  targetUrl,
}: BrowserLoadingStateProps) {
  if (!isLoading) return null;

  return (
    <>
      {/* 1. Safari-Style Top Progress Bar attached right under toolbar */}
      <div className="absolute top-0 left-0 right-0 h-[2.5px] z-50 overflow-hidden bg-transparent">
        <motion.div
          initial={{ width: "8%" }}
          animate={{
            width: `${Math.min(Math.max(progress, 15), 98)}%`,
          }}
          transition={{
            duration: 0.35,
            ease: "easeOut",
          }}
          className="h-full bg-gradient-to-r from-violet-600 via-indigo-500 to-sky-400 shadow-[0_0_8px_rgba(99,102,241,0.6)]"
        />
      </div>

      {/* 2. Soft Ambient Viewport Skeleton Loader while iframe connects */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/10 dark:bg-black/40 backdrop-blur-[2px] transition-opacity duration-200">
        <div className="flex flex-col items-center gap-3 px-6 py-4 rounded-xl bg-white/90 dark:bg-[#0c1222]/90 border border-slate-200/80 dark:border-white/10 shadow-xl max-w-[320px] text-center">
          <div className="relative flex items-center justify-center">
            <Loader2 className="h-6 w-6 text-violet-600 dark:text-violet-400 animate-spin" />
            <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-md animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              Connecting to Live Project...
            </p>
            {targetUrl && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-[260px]">
                {targetUrl.replace(/^https?:\/\//, "")}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
