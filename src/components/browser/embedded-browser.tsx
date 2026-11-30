"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { BrowserToolbar } from "@/components/browser/browser-toolbar";
import { BrowserLoadingState } from "@/components/browser/browser-loading-state";
import { BrowserPreviewFallback, PreviewProject } from "@/components/browser/browser-preview-fallback";
import { BrowserSearchResults } from "@/components/browser/browser-search-results";
import { cn } from "@/lib/utils";

interface EmbeddedBrowserProps {
  initialUrl: string;
  activeProjectName?: string;
  onUrlChange?: (url: string) => void;
  className?: string;
  /**
   * When false the browser shows its loading state and does NOT start loading the site yet.
   * Flip to true (e.g. when the visitor starts scrolling) to begin loading.
   */
  active?: boolean;
  /** Projects from the CMS, used for the "alternative projects" shortcuts on the blocked screen */
  projects?: PreviewProject[];
  /** Width in px the site is rendered at before being scaled to fit the device screen (phone 390, tablet 1024, laptop 1150) */
  virtualWidth?: number;
  /** Phone mode: slimmer toolbar */
  compact?: boolean;
}

export function EmbeddedBrowser({
  initialUrl,
  activeProjectName,
  onUrlChange,
  className,
  active = true,
  projects,
  virtualWidth = 1150,
  compact = false,
}: EmbeddedBrowserProps) {
  // Navigation stack state
  const [historyStack, setHistoryStack] = useState<string[]>([initialUrl]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentUrl = historyStack[historyIndex] || initialUrl;
  const isSearchMode = currentUrl.startsWith("search://");

  // Browser status states
  const [isLoading, setIsLoading] = useState(!isSearchMode);
  const [hasError, setHasError] = useState(false);
  const [loadKey, setLoadKey] = useState(0); // Forces iframe refresh
  const [blockReason, setBlockReason] = useState<string>("");

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const loadTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const minLoadTimerRef = useRef<NodeJS.Timeout | null>(null);
  const loadStartRef = useRef<number>(0);
  // Keep the first loading state on screen at least this long so it is clearly seen after the device powers on
  const minLoadMsRef = useRef<number>(900);

  // Simulated progress bar (the real load progress of a cross-origin iframe is not observable)
  const [progress, setProgress] = useState(12);
  useEffect(() => {
    setProgress(12);
    if (!isLoading || isSearchMode) return;
    const id = setInterval(() => {
      setProgress((p) => (p >= 90 ? p : p + (90 - p) * 0.12));
    }, 250);
    return () => clearInterval(id);
  }, [isLoading, isSearchMode, loadKey]);

  // Remember when the site actually started loading (for the minimum display time)
  useEffect(() => {
    if (active) loadStartRef.current = Date.now();
  }, [active]);

  useEffect(() => {
    return () => {
      if (minLoadTimerRef.current) clearTimeout(minLoadTimerRef.current);
    };
  }, []);

  // Responsive Viewport Dimensions & Desktop Scaling
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    if (!viewportRef.current) return;
    const updateDimensions = () => {
      if (viewportRef.current) {
        setViewportSize({
          width: viewportRef.current.clientWidth,
          height: viewportRef.current.clientHeight,
        });
      }
    };
    updateDimensions();

    const ro = new ResizeObserver(updateDimensions);
    ro.observe(viewportRef.current);
    return () => ro.disconnect();
  }, []);

  // Sync when parent selects a different project
  useEffect(() => {
    if (initialUrl && initialUrl !== currentUrl) {
      setHistoryStack((prev) => {
        if (prev[prev.length - 1] === initialUrl) return prev;
        return [...prev.slice(0, historyIndex + 1), initialUrl];
      });
      setHistoryIndex((prev) => prev + 1);
      setIsLoading(!initialUrl.startsWith("search://"));
      setHasError(false);
      setLoadKey((k) => k + 1);
    }
  }, [initialUrl, currentUrl, historyIndex]);

  // Pre-check whether the site allows being framed. Sites that send X-Frame-Options /
  // CSP frame-ancestors show Chrome's "refused to connect" page, which an iframe can never
  // detect on its own. The admin saves the last check result on each project (embedStatus),
  // so known-blocked sites show the preview instantly with no flash of the broken iframe.
  useEffect(() => {
    if (!active || isSearchMode || !/^https?:\/\//.test(currentUrl)) return;
    let cancelled = false;

    const saved = projects?.find((p: any) => p.liveUrl === currentUrl) as any;
    const preBlocked = saved?.embedStatus === "blocked" || saved?.embedStatus === "unreachable";
    if (preBlocked) {
      setBlockReason(saved.embedStatus === "unreachable" ? "unreachable" : "saved-blocked");
      setIsLoading(false);
      setHasError(true);
    } else {
      setBlockReason("");
    }

    (async () => {
      try {
        const res = await fetch(`/api/embed-check?url=${encodeURIComponent(currentUrl)}`);
        const json = await res.json();
        if (cancelled) return;
        if (json && json.embeddable === false) {
          setBlockReason(json.reason || "blocked");
          setIsLoading(false);
          setHasError(true);
        } else if (preBlocked) {
          // site changed its headers and can be embedded now
          setBlockReason("");
          setHasError(false);
          setIsLoading(true);
          setLoadKey((k) => k + 1);
        }
      } catch {
        // check failed -> keep whatever we know
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUrl, active, isSearchMode]);

  // Notify parent of current URL
  useEffect(() => {
    if (onUrlChange) {
      onUrlChange(currentUrl);
    }
  }, [currentUrl, onUrlChange]);

  // Safety timer for cross-origin load response
  useEffect(() => {
    if (isLoading && !isSearchMode && active) {
      if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
      // If iframe doesn't report load in 10s, clear loading state
      loadTimeoutRef.current = setTimeout(() => {
        setIsLoading(false);
      }, 10000);
    } else if (isSearchMode) {
      setIsLoading(false);
    }
    return () => {
      if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
    };
  }, [isLoading, currentUrl, isSearchMode, active]);

  // Handlers
  const handleNavigate = useCallback((newUrl: string) => {
    setHistoryStack((prev) => {
      const nextStack = [...prev.slice(0, historyIndex + 1), newUrl];
      return nextStack;
    });
    setHistoryIndex((prev) => prev + 1);
    setIsLoading(!newUrl.startsWith("search://"));
    setHasError(false);
    setLoadKey((k) => k + 1);
  }, [historyIndex]);

  const handleBack = useCallback(() => {
    if (historyIndex > 0) {
      const targetUrl = historyStack[historyIndex - 1];
      setHistoryIndex((i) => i - 1);
      setIsLoading(!targetUrl.startsWith("search://"));
      setHasError(false);
      setLoadKey((k) => k + 1);
    }
  }, [historyIndex, historyStack]);

  const handleForward = useCallback(() => {
    if (historyIndex < historyStack.length - 1) {
      const targetUrl = historyStack[historyIndex + 1];
      setHistoryIndex((i) => i + 1);
      setIsLoading(!targetUrl.startsWith("search://"));
      setHasError(false);
      setLoadKey((k) => k + 1);
    }
  }, [historyIndex, historyStack]);

  const handleReload = useCallback(() => {
    if (!currentUrl.startsWith("search://")) {
      setIsLoading(true);
    }
    setHasError(false);
    setLoadKey((k) => k + 1);
  }, [currentUrl]);

  const handleIframeLoad = () => {
    if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
    const wait = Math.max(0, minLoadMsRef.current - (Date.now() - loadStartRef.current));
    minLoadMsRef.current = 0; // only applies to the very first reveal
    if (wait > 0) {
      setProgress(96);
      minLoadTimerRef.current = setTimeout(() => setIsLoading(false), wait);
    } else {
      setIsLoading(false);
    }
  };

  const handleIframeError = () => {
    if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
    setIsLoading(false);
    setHasError(true);
  };

  // Virtual Desktop Resolution: 1150px
  // Prevents websites from blowing up mobile elements and makes layouts look properly scaled
  const targetVirtualWidth = virtualWidth;
  const scale =
    viewportSize.width > 0
      ? Math.min(1, Math.max(0.3, viewportSize.width / targetVirtualWidth))
      : 0.65;
  const scaledWidth = viewportSize.width > 0 ? targetVirtualWidth : "100%";
  const scaledHeight =
    viewportSize.height > 0 ? Math.round(viewportSize.height / scale) : "100%";

  return (
    <div
      className={cn(
        "relative flex flex-col w-full h-full bg-white dark:bg-[#070b16] select-none overflow-hidden",
        className
      )}
    >
      {/* 1. Browser Toolbar (Safari styling) */}
      <BrowserToolbar
        currentUrl={currentUrl}
        isLoading={isLoading}
        canGoBack={historyIndex > 0}
        canGoForward={historyIndex < historyStack.length - 1}
        onBack={handleBack}
        onForward={handleForward}
        compact={compact}
        onReload={handleReload}
        onNavigate={handleNavigate}
      />

      {/* 2. Interactive Viewport Canvas */}
      <div
        ref={viewportRef}
        className="relative flex-1 w-full bg-slate-100 dark:bg-[#090d1a] overflow-hidden"
      >
        {/* Loading Progress & Skeleton Indicator */}
        <BrowserLoadingState
          isLoading={isLoading}
          targetUrl={currentUrl}
          progress={progress}
        />

        {/* Dynamic Canvas Routing */}
        {isSearchMode ? (
          /* Native Interactive Search Results View (unscaled for optimal readability) */
          <BrowserSearchResults
            query={decodeURIComponent(currentUrl.replace("search://", ""))}
            onNavigate={handleNavigate}
          />
        ) : hasError ? (
          /* Fallback: screenshot / custom preview when the site cannot be embedded */
          <BrowserPreviewFallback
            url={currentUrl}
            project={projects?.find((p) => p.liveUrl === currentUrl)}
            projects={projects}
            reason={blockReason}
            onRetry={handleReload}
            onSelectProject={handleNavigate}
            phone={compact}
          />
        ) : (
          /* Live Project Iframe Viewport with Desktop Scaling */
          <div className="relative w-full h-full overflow-hidden bg-white dark:bg-[#0a0e1c]">
            {active && (
            <iframe
              key={loadKey}
              ref={iframeRef}
              src={currentUrl}
              title={activeProjectName || "Click Point Embedded Project Preview"}
              style={
                viewportSize.width > 0
                  ? {
                      width: `${scaledWidth}px`,
                      height: `${scaledHeight}px`,
                      transform: `scale(${scale})`,
                      transformOrigin: "top left",
                    }
                  : { width: "100%", height: "100%" }
              }
              className="border-0 bg-white dark:bg-[#0a0e1c]"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              loading="lazy"
              onLoad={handleIframeLoad}
              onError={handleIframeError}
            />
            )}

            {/* Subtle Zoom & Resolution Status Pill in corner */}
            {viewportSize.width > 0 && !compact && (
              <div className="absolute bottom-2.5 right-3 z-20 pointer-events-none opacity-60 hover:opacity-100 transition-opacity">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 bg-white/90 dark:bg-black/70 backdrop-blur-xs border border-slate-200/80 dark:border-white/10 shadow-2xs">
                  <span>Pro View</span>
                  <span>•</span>
                  <span>{Math.round(scale * 100)}%</span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}