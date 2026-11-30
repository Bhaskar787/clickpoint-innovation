"use client";

import { useState } from "react";
import { ExternalLink, RefreshCw, ImageOff, ArrowRight } from "lucide-react";

export interface PreviewProject {
  id: string;
  name: string;
  liveUrl: string;
  displayUrl?: string;
  subtitle?: string;
  description?: string;
  category?: string;
  badge?: string;
  tags?: string[];
  metrics?: { label: string; value: string }[];
  thumbnailUrl?: string;
  mobileThumbnailUrl?: string;
  previewMode?: "auto" | "custom" | "none";
  accentColor?: string;
}

interface BrowserPreviewFallbackProps {
  url: string;
  /** Full project record for the URL being shown (may be undefined for manually typed URLs) */
  project?: PreviewProject;
  projects?: PreviewProject[];
  reason?: string;
  onRetry: () => void;
  onSelectProject?: (url: string) => void;
  /** true when the device is shown as a phone (mobile view) */
  phone?: boolean;
}

/** Automatic screenshot of the live site (used when no custom preview image is uploaded). */
function autoScreenshotUrl(url: string) {
  return `https://image.thum.io/get/width/1280/crop/900/noanimate/${url}`;
}

/**
 * Shown inside the tablet when the site cannot be embedded (X-Frame-Options / CSP) or is unreachable.
 * Priority: custom uploaded preview image -> automatic screenshot -> designed info card.
 */
export function BrowserPreviewFallback({
  url,
  project,
  projects,
  reason,
  onRetry,
  onSelectProject,
  phone = false,
}: BrowserPreviewFallbackProps) {
  const unreachable = reason === "unreachable" || reason === "timeout";
  // Mobile view: a portrait screenshot uploaded in the admin wins over the desktop one
  const phoneImage = phone ? project?.mobileThumbnailUrl?.trim() || "" : "";
  const custom = phoneImage || project?.thumbnailUrl?.trim() || "";
  // Mode: explicit choice from the admin, otherwise custom image if present, else automatic screenshot
  const baseMode = project?.previewMode || (custom ? "custom" : "auto");
  const mode = baseMode === "none" ? "none" : phoneImage ? "custom" : baseMode;
  const [stage, setStage] = useState<"custom" | "auto" | "none">(() => {
    if (mode === "none") return "none";
    if (mode === "custom" && custom) return "custom";
    return unreachable ? "none" : "auto";
  });
  // A landscape (desktop) picture inside a portrait phone screen: show all of it instead of cropping the middle
  const letterbox = phone && !(stage === "custom" && phoneImage);
  const [loaded, setLoaded] = useState(false);

  const imgSrc =
    stage === "custom" ? custom : stage === "auto" ? autoScreenshotUrl(url) : "";

  const host = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  })();

  function handleImgError() {
    setLoaded(false);
    setStage((s) => (s === "custom" ? "auto" : "none"));
  }

  const alternatives = (projects || []).filter((p) => p.liveUrl !== url).slice(0, 3);

  return (
    <div className="absolute inset-0 z-30 overflow-hidden bg-slate-100 dark:bg-[#070b16] select-none">
      {/* ── Screenshot / custom preview ── */}
      {imgSrc ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-200 to-slate-100 dark:from-[#0e1426] dark:to-[#090d1a]" />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {letterbox && (
            <img
              key={`bg-${imgSrc}`}
              src={imgSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full scale-125 object-cover blur-2xl transition-opacity duration-500 ${
                loaded ? "opacity-50" : "opacity-0"
              }`}
            />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={imgSrc}
            src={imgSrc}
            alt={`${project?.name || host} website preview`}
            onLoad={() => setLoaded(true)}
            onError={handleImgError}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
              letterbox ? "object-contain object-center" : "object-cover object-top"
            } ${loaded ? "opacity-100" : "opacity-0"}`}
          />
          {/* soft bottom fade so the info bar reads well on any screenshot */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        </>
      ) : (
        /* ── Designed info card when there is no image at all ── */
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-[#0e1426] dark:via-[#0a0e1c] dark:to-[#120f2b]">
          <div className="max-w-md text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <ImageOff className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {project?.name || host}
            </h3>
            {project?.subtitle && (
              <p className="text-xs font-medium text-violet-600 dark:text-violet-300">
                {project.subtitle}
              </p>
            )}
            {project?.description && (
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {project.description}
              </p>
            )}
            {project?.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {project.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Top-left notice chip ── */}
      <div className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        {unreachable ? "Site unreachable – showing saved preview" : "Preview image – live embed blocked by site"}
      </div>

      {/* ── Bottom action bar ── */}
      {(imgSrc || project) && (
        <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0 text-white">
              {imgSrc && (
                <>
                  <p className="truncate text-sm sm:text-base font-bold drop-shadow">
                    {project?.name || host}
                  </p>
                  <p className="truncate font-mono text-[11px] text-white/75">
                    {project?.displayUrl || host}
                  </p>
                </>
              )}
              {project?.metrics && project.metrics.length > 0 && imgSrc && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {project.metrics.slice(0, 3).map((m) => (
                    <span
                      key={m.label}
                      className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm"
                    >
                      {m.value} · {m.label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25 dark:bg-white/10"
              >
                <RefreshCw className="h-3 w-3" />
                Retry live
              </button>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-lg transition-colors hover:bg-violet-700"
              >
                Visit live site
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {!imgSrc && alternatives.length > 0 && onSelectProject && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              {alternatives.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProject(p.liveUrl)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-violet-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                >
                  {p.name.split(" ")[0]}
                  <ArrowRight className="h-2.5 w-2.5 opacity-60" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* No image and no project record: keep actions reachable */}
      {!imgSrc && !project && (
        <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Try Again
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Open in New Tab <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}