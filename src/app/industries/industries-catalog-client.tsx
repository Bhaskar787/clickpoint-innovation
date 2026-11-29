"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { IndustriesPageContent, IndustryItem } from "@/types";
import Navbar from "@/components/layout/navbar";
import { PageHeader } from "@/components/layout/page-header";
import Footer from "@/components/layout/footer";
import CTASection from "@/components/sections/cta-section";
import { IndustryIcon } from "@/components/ui/industry-icon";

interface IndustriesCatalogClientProps {
  initialContent: IndustriesPageContent;
}

export default function IndustriesCatalogClient({ initialContent }: IndustriesCatalogClientProps) {
  const hero = initialContent?.hero || {
    badge: "Industry Domain Solutions",
    title: "Tailored Engineering for High-Growth Enterprise Sectors",
    subtitle:
      "Deep domain expertise, SOC2 & HIPAA compliant security models, and specialized AI infrastructure built for mission-critical industries.",
  };

  const industriesList = initialContent?.industries || [];

  // Same rule as before: the last two words of the CMS title are highlighted.
  const heroWords: string[] = (hero.title || "").split(" ").filter(Boolean);
  const heroTitle = heroWords.length
    ? { lead: heroWords.slice(0, -2).join(" "), highlight: heroWords.slice(-2).join(" ") }
    : { lead: "Tailored Engineering for", highlight: "High-Growth Sectors" };

  return (
    <main className="relative overflow-hidden bg-white dark:bg-[#080B16]">
      <Navbar transparentOnTop />

      {/* Hero — shared page header */}
      <PageHeader
        breadcrumb={[{ label: "Portfolio" }]}
        badge={hero.badge || "Industry Domain Solutions"}
        title={heroTitle.lead}
        highlight={heroTitle.highlight}
        subtitle={hero.subtitle}
      />

      {/* Dynamic Industry Sectors Catalog Grid */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {industriesList.map((ind: IndustryItem, idx: number) => {
              const activeProjects = (ind.projects || []).filter(
                (p: any) => !p.isDraft && p.status !== "draft"
              );
              const projectCount = activeProjects.length;
              return (
                <motion.div
                  key={ind.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05, ease: "easeOut" }}
                  className="h-full"
                >
                  <div className="h-full group relative flex flex-col justify-between overflow-hidden rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 shadow-sm transition-all duration-200 hover:border-slate-300 dark:hover:border-white/[0.16] hover:-translate-y-0.5">
                    <div>
                      {/* Top Badges Row */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-xs border border-violet-200/80 dark:border-white/[0.08] bg-violet-50/80 dark:bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-violet-700 dark:text-violet-300 truncate max-w-[65%]">
                          <IndustryIcon
                            icon={ind.icon}
                            iconName={ind.iconName}
                            industryId={ind.id}
                            fallbackIndex={idx}
                            className="h-3.5 w-3.5 shrink-0 text-violet-600 dark:text-violet-400"
                          />
                          <span className="truncate">{ind.heroBadge || ind.title}</span>
                        </span>

                        {projectCount > 0 && (
                          <span className="shrink-0 inline-flex items-center text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-xs border border-emerald-200/80 dark:border-emerald-800/60">
                            <span>
                              {projectCount} {projectCount === 1 ? "Case Study" : "Case Studies"}
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Title & Subtitle */}
                      <h3 className="mt-4 card-title text-ink dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
                        {ind.title}
                      </h3>

                      {ind.subtitle && (
                        <p className="mt-1 text-[11px] font-semibold text-violet-600 dark:text-violet-400 line-clamp-1">
                          {ind.subtitle}
                        </p>
                      )}

                      <p className="mt-2.5 card-body text-ink/70 dark:text-slate-300 line-clamp-3 min-h-[4rem]">
                        {ind.desc}
                      </p>

                      {/* Key Metrics Grid - Readable & Non-Truncating */}
                      {ind.keyMetrics && ind.keyMetrics.length > 0 && (
                        <div className="mt-5 grid grid-cols-3 gap-1 rounded-xs bg-slate-50/90 dark:bg-slate-900/60 p-2.5 border border-slate-100 dark:border-white/[0.06] divide-x divide-slate-200/80 dark:divide-white/[0.06]">
                          {ind.keyMetrics.slice(0, 3).map((m: any, mIdx: number) => (
                            <div key={mIdx} className="px-1 text-center" title={m.label}>
                              <p className="font-display text-xs sm:text-sm lg:text-base font-bold text-violet-700 dark:text-violet-300 tracking-tight leading-none truncate">
                                {m.value}
                              </p>
                              <p className="text-[10px] leading-tight font-medium text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 h-7 flex items-center justify-center text-center">
                                {m.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Target Solutions List */}
                      {ind.solutions && ind.solutions.length > 0 && (
                        <div className="mt-5 space-y-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Core Sector Engineering
                          </p>
                          {ind.solutions.slice(0, 2).map((sol: any, sIdx: number) => (
                            <div key={sIdx} className="flex items-start gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                              <CheckCircle2 className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{typeof sol === "string" ? sol : sol.title}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Explore Link CTA */}
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
                      <Link
                        href={`/portfolio/${ind.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:text-violet-800 dark:hover:text-violet-300 transition-colors group/cta"
                      >
                        <span>Explore {ind.title.split("&")[0].trim()}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/cta:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CTASection />
      <Footer />
    </main>
  );
}