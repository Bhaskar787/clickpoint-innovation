"use client";

import { ChevronLeft, ChevronRight, RotateCw, ExternalLink } from "lucide-react";
import { BrowserAddressBar } from "@/components/browser/browser-address-bar";
import { cn } from "@/lib/utils";

interface BrowserToolbarProps {
  currentUrl: string;
  isLoading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  onNavigate: (url: string) => void;
  className?: string;
  /** Phone mode: hides the forward and open-in-new-tab buttons so the address bar has room */
  compact?: boolean;
}

export function BrowserToolbar({
  currentUrl,
  isLoading,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  onReload,
  onNavigate,
  className,
  compact = false,
}: BrowserToolbarProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5",
        // Safari Top Toolbar Bar
        "bg-slate-50/95 dark:bg-[#0c1020]/95 backdrop-blur-md",
        "border-b border-slate-200/80 dark:border-white/[0.08]",
        className
      )}
    >
      {/* 1. Back Navigation Button */}
      <button
        type="button"
        onClick={onBack}
        disabled={!canGoBack}
        title="Click to go back"
        className={cn(
          "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg transition-colors",
          canGoBack
            ? "text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 cursor-pointer"
            : "text-slate-300 dark:text-slate-600 cursor-not-allowed"
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* 2. Forward Navigation Button */}
      {!compact && <button
        type="button"
        onClick={onForward}
        disabled={!canGoForward}
        title="Click to go forward"
        className={cn(
          "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg transition-colors",
          canGoForward
            ? "text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 cursor-pointer"
            : "text-slate-300 dark:text-slate-600 cursor-not-allowed"
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </button>}

      {/* 3. Reload Button */}
      <button
        type="button"
        onClick={onReload}
        title="Reload current page"
        className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors cursor-pointer"
      >
        <RotateCw className={cn("h-3.5 w-3.5", isLoading && "animate-spin text-violet-600 dark:text-violet-400")} />
      </button>

      {/* 4. Safari Address & Search Bar */}
      <BrowserAddressBar
        currentUrl={currentUrl}
        isLoading={isLoading}
        onNavigate={onNavigate}
        className="mx-1"
      />

      {/* 5. Open in New Tab Button */}
      {!compact && (() => {
        const externalHref = currentUrl.startsWith("search://")
          ? `https://www.google.com/search?q=${encodeURIComponent(decodeURIComponent(currentUrl.replace("search://", "")))}`
          : currentUrl;

        return (
          <a
            href={externalHref}
            target="_blank"
            rel="noopener noreferrer"
            title={currentUrl.startsWith("search://") ? "Search on Google in new tab" : "Open website in new browser tab"}
            className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10 hover:text-violet-600 dark:hover:text-violet-400 transition-colors shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        );
      })()}
    </div>
  );
}