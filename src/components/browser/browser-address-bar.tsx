"use client";

import { useState, useEffect, useRef } from "react";
import { Lock, Search, X, Globe, ArrowRight, ArrowUpRight, Sparkles, Compass } from "lucide-react";
import { SHOWCASE_PROJECTS } from "@/data/showcase-projects";
import { cn } from "@/lib/utils";

interface BrowserAddressBarProps {
  currentUrl: string;
  isLoading: boolean;
  onNavigate: (url: string) => void;
  className?: string;
}

const COMMON_PAGES = [
  { name: "About Us", path: "/about" },
  { name: "Services", path: "/services" },
  { name: "Case Studies", path: "/case-studies" },
  { name: "Testimonials", path: "/testimonials" },
  { name: "Careers", path: "/careers" },
  { name: "Contact", path: "/contact" },
];

export function BrowserAddressBar({
  currentUrl,
  isLoading,
  onNavigate,
  className,
}: BrowserAddressBarProps) {
  // Format initial display value
  const getDisplayFromUrl = (url: string) => {
    if (url.startsWith("search://")) {
      return decodeURIComponent(url.replace("search://", ""));
    }
    return url;
  };

  const [inputValue, setInputValue] = useState(getDisplayFromUrl(currentUrl));
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync input value with external currentUrl updates
  useEffect(() => {
    setInputValue(getDisplayFromUrl(currentUrl));
  }, [currentUrl]);

  const sanitizeAndNavigate = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    // Block dangerous protocols
    const lowercase = trimmed.toLowerCase();
    if (
      lowercase.startsWith("javascript:") ||
      lowercase.startsWith("data:") ||
      lowercase.startsWith("file:") ||
      lowercase.startsWith("vbscript:")
    ) {
      alert("Unsafe URL protocol blocked. Only HTTP & HTTPS websites are allowed.");
      setInputValue(getDisplayFromUrl(currentUrl));
      return;
    }

    // Handle relative internal paths (/about, /services, /case-studies, etc.)
    if (trimmed.startsWith("/")) {
      onNavigate(trimmed);
      setIsFocused(false);
      return;
    }

    // Check if input looks like a search query (has spaces or no dot)
    const isSearchQuery = trimmed.includes(" ") || (!trimmed.includes(".") && !trimmed.startsWith("http"));

    if (isSearchQuery) {
      onNavigate(`search://${encodeURIComponent(trimmed)}`);
      setIsFocused(false);
      return;
    }

    // Ensure valid HTTP/HTTPS protocol
    let validUrl = trimmed;
    if (!validUrl.startsWith("http://") && !validUrl.startsWith("https://")) {
      validUrl = `https://${validUrl}`;
    }

    onNavigate(validUrl);
    setIsFocused(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      inputRef.current?.blur();
      sanitizeAndNavigate(inputValue);
    } else if (e.key === "Escape") {
      setInputValue(getDisplayFromUrl(currentUrl));
      inputRef.current?.blur();
      setIsFocused(false);
    }
  };

  const domainDisplay = (() => {
    if (currentUrl.startsWith("search://")) {
      return `Search: ${decodeURIComponent(currentUrl.replace("search://", ""))}`;
    }
    if (currentUrl.startsWith("/")) {
      return `Click Point: ${currentUrl}`;
    }
    try {
      const parsed = new URL(currentUrl);
      return parsed.hostname.replace(/^www\./, "");
    } catch {
      return currentUrl;
    }
  })();

  const isSearchActive = currentUrl.startsWith("search://");

  // Instant Suggestions filtering
  const trimmed = inputValue.trim().toLowerCase();
  const matchingProjects = trimmed
    ? SHOWCASE_PROJECTS.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          (p.displayUrl && p.displayUrl.toLowerCase().includes(trimmed))
      ).slice(0, 3)
    : [];

  const matchingPages = trimmed
    ? COMMON_PAGES.filter((pg) => pg.name.toLowerCase().includes(trimmed) || pg.path.includes(trimmed)).slice(0, 2)
    : [];

  return (
    <div className="relative flex-1">
      <div
        className={cn(
          "relative flex items-center h-8 sm:h-9 px-3 rounded-lg text-xs transition-all duration-200",
          "bg-slate-100/90 dark:bg-black/35 hover:bg-slate-200/70 dark:hover:bg-black/50",
          "border border-slate-200/90 dark:border-white/10",
          isFocused
            ? "ring-2 ring-violet-500/50 bg-white dark:bg-[#05070F] border-violet-500/60 shadow-sm"
            : "shadow-2xs",
          className
        )}
      >
        {/* Left Icon: SSL Lock, Search Glass, or Internal */}
        <div className="flex items-center gap-1.5 shrink-0 mr-2 text-slate-400 dark:text-slate-500">
          {isFocused || isSearchActive ? (
            <Search className="h-3.5 w-3.5 text-violet-500" />
          ) : currentUrl.startsWith("/") ? (
            <Compass className="h-3.5 w-3.5 text-violet-500" />
          ) : (
            <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          )}
        </div>

        {/* Main Input Field */}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => {
            setIsFocused(true);
            inputRef.current?.select();
          }}
          onBlur={() => {
            // Delay closing to allow clicking suggestions
            setTimeout(() => {
              setIsFocused(false);
              if (!inputValue.trim()) {
                setInputValue(getDisplayFromUrl(currentUrl));
              }
            }, 200);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search any link or enter URL..."
          className="w-full bg-transparent text-slate-800 dark:text-slate-100 text-xs sm:text-[13px] font-mono tracking-tight focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600 select-all"
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
        />

        {/* Right Controls */}
        <div className="flex items-center gap-1 shrink-0 ml-2">
          {isFocused ? (
            <>
              {inputValue && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setInputValue("");
                    inputRef.current?.focus();
                  }}
                  className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  title="Clear input"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => sanitizeAndNavigate(inputValue)}
                className="p-1 rounded-md bg-violet-600 hover:bg-violet-700 text-white transition-colors cursor-pointer"
                title="Go to website or search"
              >
                <ArrowRight className="h-3 w-3" />
              </button>
            </>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 bg-slate-200/60 dark:bg-white/5 border border-slate-300/40 dark:border-white/5 truncate max-w-[140px]">
              {isSearchActive ? (
                <Search className="h-2.5 w-2.5 text-violet-400" />
              ) : (
                <Globe className="h-2.5 w-2.5 opacity-70" />
              )}
              <span className="truncate">{domainDisplay}</span>
            </span>
          )}
        </div>

        {/* Safari Micro Progress Line */}
        {isLoading && (
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent overflow-hidden rounded-b-lg">
            <div className="h-full bg-gradient-to-r from-violet-600 to-indigo-500 animate-pulse w-full" />
          </div>
        )}
      </div>

      {/* Instant Search Suggestions Floating Menu */}
      {isFocused && trimmed && (
        <div
          ref={dropdownRef}
          className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-lg bg-white dark:bg-[#090D1A] border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden p-1.5 text-left text-xs animate-in fade-in-50 duration-100"
        >
          {/* Quick Action: Search Query */}
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              sanitizeAndNavigate(inputValue);
            }}
            className="flex items-center justify-between p-2 rounded-md hover:bg-violet-50 dark:hover:bg-violet-950/40 text-slate-700 dark:text-slate-200 hover:text-violet-600 dark:hover:text-violet-300 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-violet-500" />
              <span>Search &ldquo;<strong className="text-violet-600 dark:text-violet-400">{inputValue}</strong>&rdquo; in iPad</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Enter</span>
          </div>

          {/* Matching Projects */}
          {matchingProjects.length > 0 && (
            <div className="pt-1 border-t border-slate-100 dark:border-white/5 mt-1">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-500" />
                <span>Live Systems</span>
              </div>
              {matchingProjects.map((p) => (
                <div
                  key={p.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onNavigate(p.liveUrl);
                    setIsFocused(false);
                  }}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer text-slate-700 dark:text-slate-200"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-[10.5px] font-mono text-slate-400 underline">{p.displayUrl}</span>
                  </div>
                  <ArrowUpRight className="h-3 w-3 text-violet-500" />
                </div>
              ))}
            </div>
          )}

          {/* Matching Internal Pages */}
          {matchingPages.length > 0 && (
            <div className="pt-1 border-t border-slate-100 dark:border-white/5 mt-1">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <Compass className="h-3 w-3 text-violet-500" />
                <span>Click Point Pages</span>
              </div>
              {matchingPages.map((pg) => (
                <div
                  key={pg.path}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onNavigate(pg.path);
                    setIsFocused(false);
                  }}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer text-slate-700 dark:text-slate-200"
                >
                  <span className="font-semibold">{pg.name}</span>
                  <span className="text-[10.5px] font-mono text-violet-500">{pg.path}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
