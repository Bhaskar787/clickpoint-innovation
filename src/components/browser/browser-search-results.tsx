"use client";

import { useMemo } from "react";
import { Search, Globe, ArrowUpRight, Sparkles, ExternalLink, Compass } from "lucide-react";
import { SHOWCASE_PROJECTS, ShowcaseProject } from "@/data/showcase-projects";
import { Button } from "@/components/ui/button";

interface BrowserSearchResultsProps {
  query: string;
  onNavigate: (url: string) => void;
}

const SITE_PAGES = [
  { title: "Home / Overview", path: "/", desc: "Main Click Point Innovations engineering landing page" },
  { title: "About Us", path: "/about", desc: "Our mission, leadership, core values, and company journey" },
  { title: "Services & Capabilities", path: "/services", desc: "Full-stack development, AI copilots, cloud architecture, and DevOps" },
  { title: "Case Studies & Product Launches", path: "/case-studies", desc: "Deep architectural breakdowns and enterprise impact benchmarks" },
  { title: "Client Testimonials & Reviews", path: "/testimonials", desc: "Verified executive endorsements and client satisfaction ratings" },
  { title: "Careers & Engineering Pods", path: "/careers", desc: "Join our senior engineering team and autonomous product pods" },
  { title: "Tech Insights & Blog", path: "/blog", desc: "Engineering deep-dives, architectural best practices, and AI tutorials" },
  { title: "Contact & Architecture Discovery", path: "/contact", desc: "Schedule a technical consultation with senior engineers" },
];

export function BrowserSearchResults({ query, onNavigate }: BrowserSearchResultsProps) {
  const cleanQuery = query.trim().toLowerCase();

  // Filter matching showcase projects
  const matchingProjects = useMemo(() => {
    if (!cleanQuery) return SHOWCASE_PROJECTS;
    return SHOWCASE_PROJECTS.filter((p) => {
      const tagsStr = (p.tags || []).join(" ");
      const haystack = `${p.name} ${p.category} ${p.displayUrl || ""} ${tagsStr} ${p.description || ""}`.toLowerCase();
      return cleanQuery.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [cleanQuery]);

  // Filter matching internal pages
  const matchingPages = useMemo(() => {
    if (!cleanQuery) return SITE_PAGES;
    return SITE_PAGES.filter((pg) => {
      const haystack = `${pg.title} ${pg.path} ${pg.desc}`.toLowerCase();
      return cleanQuery.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [cleanQuery]);

  return (
    <div className="w-full h-full overflow-y-auto bg-slate-50 dark:bg-[#05070F] text-slate-800 dark:text-slate-200 p-4 sm:p-6 lg:p-8 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Search Query Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white shadow-xs">
              <Search className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Search Results
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                &ldquo;{query}&rdquo;
              </h2>
            </div>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {matchingProjects.length + matchingPages.length} Results
          </div>
        </div>

        {/* Section 1: Matching Live Systems & Projects */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Matching Live Systems</span>
          </div>

          {matchingProjects.length > 0 ? (
            <div className="space-y-2">
              {matchingProjects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onNavigate(p.liveUrl)}
                  className="group flex items-center justify-between p-3 rounded-lg border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#090D1A] hover:border-violet-400 dark:hover:border-violet-500/50 hover:shadow-sm transition-all cursor-pointer"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors truncate">
                        {p.name}
                      </span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-300 border border-violet-100 dark:border-violet-900/40">
                        {p.category}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 underline underline-offset-2 decoration-slate-300 dark:decoration-slate-700 mt-0.5 truncate">
                      {p.displayUrl || p.liveUrl}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0 h-8 px-2.5 text-xs font-semibold gap-1 group-hover:border-violet-500 group-hover:text-violet-600 dark:group-hover:text-violet-300"
                  >
                    <span>Browse</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-lg bg-slate-100 dark:bg-white/[0.03] text-xs text-slate-500 dark:text-slate-400">
              No live projects directly matched &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>

        {/* Section 2: Matching Click Point Pages */}
        {matchingPages.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              <Compass className="h-3.5 w-3.5 text-violet-500" />
              <span>Click Point Studio Pages</span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {matchingPages.slice(0, 4).map((pg) => (
                <div
                  key={pg.path}
                  onClick={() => onNavigate(pg.path)}
                  className="group p-3 rounded-lg border border-slate-200/80 dark:border-white/[0.06] bg-white/70 dark:bg-[#090D1A]/70 hover:border-violet-400 dark:hover:border-violet-500/40 transition-all cursor-pointer"
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                    {pg.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {pg.desc}
                  </div>
                  <div className="mt-1 text-[10.5px] font-mono text-violet-600 dark:text-violet-400">
                    {pg.path} ↗
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Web Search Quick Links */}
        <div className="pt-2 pb-4">
          <div className="p-3.5 rounded-lg border border-slate-200/70 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Want to search external web engines for &ldquo;{query}&rdquo;?
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(query)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="sm" variant="outline" className="h-7 text-xs px-2.5 gap-1">
                  <span>Google</span>
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </a>
              <a
                href={`https://duckduckgo.com/?q=${encodeURIComponent(query)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button size="sm" variant="outline" className="h-7 text-xs px-2.5 gap-1">
                  <span>DuckDuckGo</span>
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
