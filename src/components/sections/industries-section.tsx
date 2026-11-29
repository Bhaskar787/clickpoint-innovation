"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
} from "lucide-react";
import { DEFAULT_LANDING_DATA } from "@/data/default-landing-data";
import { INDUSTRIES_DATA } from "@/data/landing-data";
import { IndustryIcon } from "@/components/ui/industry-icon";

import { MaskReveal } from "@/components/common/mask-reveal";
// Number of industries shown in the homepage preview grid before linking out to /industries
const HOMEPAGE_INDUSTRIES_PREVIEW_COUNT = 6;

interface IndustriesSectionProps {
  initialHeader?: any;
  initialIndustries?: any[];
}

export default function IndustriesSection({ initialHeader, initialIndustries }: IndustriesSectionProps = {}) {
  const [industriesHeader, setIndustriesHeader] = useState(
    initialHeader || DEFAULT_LANDING_DATA.industriesHeader
  );
  const [industries, setIndustries] = useState<any[]>(
    initialIndustries && initialIndustries.length > 0 ? initialIndustries : INDUSTRIES_DATA
  );

  useEffect(() => {
    async function loadDynamicIndustriesHeader() {
      try {
        const res = await fetch("/api/landing");
        const json = await res.json();
        if (json.success && json.data && json.data.industriesHeader) {
          setIndustriesHeader({ ...DEFAULT_LANDING_DATA.industriesHeader, ...json.data.industriesHeader });
        }
      } catch (err) {
        console.warn("Using default industries header content:", err);
      }
    }

    async function loadDynamicIndustriesCatalog() {
      try {
        const res = await fetch("/api/industries");
        const json = await res.json();
        if (json.success && json.data && Array.isArray(json.data.industries) && json.data.industries.length > 0) {
          setIndustries(json.data.industries);
        }
      } catch (err) {
        console.warn("Using default industries catalog content:", err);
      }
    }

    if (!initialHeader) loadDynamicIndustriesHeader();
    if (!initialIndustries || initialIndustries.length === 0) loadDynamicIndustriesCatalog();
  }, [initialHeader, initialIndustries]);

  const selectedIds: string[] = industriesHeader?.selectedIndustryIds || [];
  const displayItems = (
    selectedIds.length > 0
      ? industries.filter((ind) => selectedIds.includes(ind.id))
      : industries
  ).slice(0, HOMEPAGE_INDUSTRIES_PREVIEW_COUNT);

  // Same link rules as before: custom URL → selected/first live project → href → detail page
  const resolveLink = (ind: any) => {
    let targetUrl = `/portfolio/${ind.id}`;
    let linkLabel = ind.cardCustomLabel || "Explore Sector Solutions";
    if (ind.cardLinkType === "custom" && ind.cardCustomUrl) {
      targetUrl = ind.cardCustomUrl;
    } else if (ind.cardLinkType === "project") {
      const selectedProj =
        ind.projects?.find((p: any) => p.id === ind.selectedProjectId || p.title === ind.selectedProjectId) ||
        ind.projects?.find((p: any) => p.liveUrl);
      if (selectedProj?.liveUrl) {
        targetUrl = selectedProj.liveUrl;
        if (!ind.cardCustomLabel) linkLabel = `View ${selectedProj.title || "Project"}`;
      }
    } else if (ind.cardCustomUrl) {
      targetUrl = ind.cardCustomUrl;
    } else if (ind.href) {
      targetUrl = ind.href;
    }
    return { targetUrl, linkLabel, isExternal: /^https?:\/\//.test(targetUrl) };
  };

  return (
    <section id="industries" className="relative py-24 lg:py-36">
      <div className="container">
        <p className="eyebrow text-ink/60 dark:text-white/60">
          <span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
          {industriesHeader.badge}
        </p>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <h2 className="display-md text-ink dark:text-white lg:col-span-7">
<MaskReveal>
            {industriesHeader.title}{" "}
            <span className="text-brand-600 dark:text-accent-500">{industriesHeader.titleHighlight}</span>
          </MaskReveal>
</h2>
          <div className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9 lg:self-end">
            {industriesHeader.subtitle && (
              <p className="text-[16px] leading-relaxed text-ink/65 dark:text-white/65">{industriesHeader.subtitle}</p>
            )}
            <Link href="/portfolio" className="btn-pill btn-pill-ghost-dark self-start">
              Full portfolio
            </Link>
          </div>
        </div>

        {/* Editorial index of sectors */}
        <ul className="mt-16 border-t border-ink/10 dark:border-white/10 lg:mt-20">
          {displayItems.map((ind: any, idx: number) => {
            const { targetUrl, linkLabel, isExternal } = resolveLink(ind);
            const metric = ind.keyMetrics?.[0];
            const rowClass =
              "relative z-10 grid items-center gap-4 py-7 transition-colors duration-500 group-hover:text-white lg:grid-cols-12 lg:gap-8 lg:py-9";
            const inner = (
              <>
                <span className="font-display text-[13px] tabular-nums text-ink/40 transition-colors group-hover:text-white/50 dark:text-white/40 lg:col-span-1">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-4 lg:col-span-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/15 text-brand-600 transition-all duration-500 group-hover:border-accent-500 group-hover:bg-accent-500 group-hover:text-night dark:border-white/15 dark:text-accent-400">
                    <IndustryIcon icon={ind.icon} iconName={ind.iconName} industryId={ind.id} fallbackIndex={idx} className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-[22px] font-medium leading-tight tracking-tight text-ink transition-colors group-hover:text-white dark:text-white sm:text-[26px] lg:text-[30px]">
                    {ind.title}
                  </h3>
                </div>
                <p className="text-[14px] leading-relaxed text-ink/60 line-clamp-2 transition-colors group-hover:text-white/70 dark:text-white/55 lg:col-span-4">
                  {ind.desc}
                </p>
                <div className="flex items-center justify-between gap-5 lg:col-span-3 lg:justify-end">
                  {metric && (
                    <span className="text-right">
                      <span className="block font-display text-[20px] font-medium leading-none tracking-tight text-ink transition-colors group-hover:text-accent-400 dark:text-white">
                        {metric.value}
                      </span>
                      <span className="mt-1.5 block max-w-[12rem] text-[10.5px] uppercase leading-snug tracking-[0.08em] text-ink/45 transition-colors group-hover:text-white/50 dark:text-white/45">
                        {metric.label}
                      </span>
                    </span>
                  )}
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-all duration-500 group-hover:rotate-45 group-hover:border-white group-hover:bg-white group-hover:text-night dark:border-white/15 dark:text-white">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <span className="sr-only">{linkLabel}</span>
              </>
            );
            return (
              <motion.li
                key={ind.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.7, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="group relative overflow-hidden border-b border-ink/10 dark:border-white/10"
              >
                {/* Night panel that wipes up behind the row on hover */}
                <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-night transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100 dark:bg-brand-600/25" />
                <div className="px-3 sm:px-5">
                  {isExternal ? (
                    <a href={targetUrl} target="_blank" rel="noopener noreferrer" className={rowClass}>
                      {inner}
                    </a>
                  ) : (
                    <Link href={targetUrl} className={rowClass}>
                      {inner}
                    </Link>
                  )}
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
