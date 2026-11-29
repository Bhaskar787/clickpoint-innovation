"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Star,
} from "lucide-react";
import { IndustryItem } from "@/types";
import Navbar from "@/components/layout/navbar";
import { PageHeader, PageHeaderStats } from "@/components/layout/page-header";
import Footer from "@/components/layout/footer";
import CTASection from "@/components/sections/cta-section";

interface IndustryDetailClientProps {
  industry: IndustryItem;
}

export default function IndustryDetailClient({ industry }: IndustryDetailClientProps) {
  return (
    <main className="relative overflow-hidden bg-white dark:bg-[#080B16]">
      <Navbar transparentOnTop />

      {/* SEQUENCE #01: HERO HEADER (shared page header) + KEY PERFORMANCE METRICS */}
      <PageHeader
        breadcrumb={[{ label: "Portfolio", href: "/portfolio" }, { label: industry.title }]}
        badge={industry.heroBadge || industry.subtitle || "Enterprise Domain Practice"}
        title={industry.title}
        subtitle={industry.desc}
        backgroundImage={industry.imageUrl || undefined}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/contact" className="btn-pill btn-pill-light">
            Book Industry Discovery Call
            <span className="btn-pill-icon">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <Link href="/portfolio" className="btn-pill btn-pill-ghost gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All Portfolio Sectors
          </Link>
        </div>

        {/* SEQUENCE #02: KEY PERFORMANCE METRICS */}
        {industry.keyMetrics && industry.keyMetrics.length > 0 && (
          <div className="mt-14">
            <p className="eyebrow mb-6 text-white/45">
              <TrendingUp className="h-4 w-4 text-accent-500" aria-hidden="true" />
              Key Performance Metrics
            </p>
            <PageHeaderStats
              items={industry.keyMetrics.map((metric: any) => ({
                value: metric.value,
                label: metric.label,
              }))}
            />
          </div>
        )}
      </PageHeader>

      {/* SEQUENCE #03: AUDITED COMPLIANCE & SECURITY BADGES */}
      {industry.complianceBadges && industry.complianceBadges.length > 0 && (
        <section className="py-12 border-b border-violet-100 dark:border-slate-800">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                <h3 className="font-display text-lg font-bold text-ink dark:text-white">
                  Audited Compliance & Security Standards
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {industry.complianceBadges.map((badge: string, bIdx: number) => (
                  <div key={bIdx} className="flex items-center gap-2 rounded-xs bg-slate-50 dark:bg-white/[0.04] p-3 border border-slate-200/80 dark:border-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SEQUENCE #04: SECTOR PERSPECTIVE & NARRATIVE OVERVIEW */}
      {industry.fullOverview && (
        <section className="py-16 bg-white dark:bg-[#080B16] border-b border-violet-100 dark:border-slate-800">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                {industry.overviewTag || "Sector Perspective"}
              </span>
              <h2 className="font-display text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
                {industry.overviewHeading || `Architecting software for ${industry.title}`}
              </h2>
              <p className="text-base sm:text-lg leading-relaxed text-ink/75 dark:text-slate-300 pt-2">
                {industry.fullOverview}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* SEQUENCE #05: FEATURED CASE STUDIES & LIVE PROJECTS */}
      {(() => {
        const visibleProjects = (industry.projects || []).filter(
          (p: any) => !p.isDraft && p.status !== "draft"
        );
        if (!visibleProjects || visibleProjects.length === 0) return null;

        return (
          <section className="py-20 lg:py-28 border-b border-violet-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1020]/40">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-14 max-w-2xl">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                  {industry.projectsTag || "Live Case Studies"}
                </p>
                <h2 className="font-display text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
                  {industry.projectsHeading || `Featured projects built for ${industry.title}`}
                </h2>
              </div>

              <div className="grid gap-8 md:grid-cols-2">
                {visibleProjects.map((proj: any, pIdx: number) => (
                  <div
                    key={proj.id || pIdx}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 sm:p-7 shadow-sm hover:border-slate-300 dark:hover:border-white/[0.16] hover:-translate-y-0.5 transition-all"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="rounded-xs bg-violet-100 dark:bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-white/[0.08]">
                            {proj.client}
                          </span>
                          {proj.featured && (
                            <span
                              className="inline-flex items-center justify-center rounded-xs bg-amber-100 dark:bg-amber-950/80 p-1 text-amber-700 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700"
                              title="Featured"
                            >
                              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            </span>
                          )}
                        </div>
                        {proj.impact && (
                          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-xs border border-emerald-500/20">
                            {proj.impact}
                          </span>
                        )}
                      </div>

                      <h3 className="card-title text-ink dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
                        {proj.title}
                      </h3>

                      <p className="card-body text-ink/70 dark:text-slate-300">
                        {proj.desc}
                      </p>

                      {/* Tech Stack Pills */}
                      {proj.techStack && proj.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {proj.techStack.map((tech: string, tIdx: number) => (
                            <span
                              key={tIdx}
                              className="rounded-xs bg-slate-100 dark:bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {proj.liveUrl && (
                      <div className="mt-8 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                        >
                          <span>View Live Project</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        <span className="text-[10px] font-mono text-slate-400">
                          {proj.liveUrl.replace("https://", "")}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* SEQUENCE #06: TARGET ENGINEERING SOLUTIONS GRID */}
      {industry.solutions && industry.solutions.length > 0 && (
        <section className="py-20 bg-white dark:bg-[#080B16]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-14 max-w-2xl">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                {industry.solutionsTag || "Target Solutions"}
              </p>
              <h2 className="font-display text-3xl font-extrabold text-ink dark:text-white sm:text-4xl">
                {industry.solutionsHeading || `Specialized engineering for ${industry.title}`}
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {industry.solutions.map((sol: any, sIdx: number) => {
                const title = typeof sol === "string" ? sol : sol.title;
                const desc = typeof sol === "string" ? "" : sol.desc;

                return (
                  <div
                    key={sIdx}
                    className="rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 shadow-xs space-y-3 hover:border-slate-300 dark:hover:border-white/[0.16] hover:-translate-y-0.5 transition-all"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-xs bg-violet-600 text-white font-bold text-xs">
                      0{sIdx + 1}
                    </div>
                    <h4 className="card-title text-ink dark:text-white">
                      {title}
                    </h4>
                    {desc && (
                      <p className="text-xs text-ink/70 dark:text-slate-300 leading-relaxed">
                        {desc}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SEQUENCE #07: CTA SECTION & FOOTER */}
      <CTASection />
      <Footer />
    </main>
  );
}
