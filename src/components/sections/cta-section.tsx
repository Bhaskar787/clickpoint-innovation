"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { DEFAULT_LANDING_DATA } from "@/data/default-landing-data";
import { useSiteData } from "@/components/common/theme-provider";

import { MaskReveal } from "@/components/common/mask-reveal";
const CTA_CACHE_KEY = "clickpoint_cta_cache_v2";

function getCachedCtaData() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CTA_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

interface CtaSectionProps {
  initialData?: any;
}

export default function CtaSection({ initialData }: CtaSectionProps = {}) {
  const { cta: contextCta } = useSiteData();
  const effectiveInitial = initialData || contextCta;

  const [ctaData, setCtaData] = useState<any>(() => effectiveInitial || getCachedCtaData() || DEFAULT_LANDING_DATA.ctaBanner);

  useEffect(() => {
    if (effectiveInitial) {
      setCtaData(effectiveInitial);
      try {
        localStorage.setItem(CTA_CACHE_KEY, JSON.stringify(effectiveInitial));
      } catch {}
    }
  }, [effectiveInitial]);

  useEffect(() => {
    if (!initialData) {
      async function loadCtaData() {
        try {
          const res = await fetch("/api/landing");
          const json = await res.json();
          if (json.success && json.data && json.data.ctaBanner) {
            const merged = {
              ...DEFAULT_LANDING_DATA.ctaBanner,
              ...json.data.ctaBanner,
            };
            setCtaData(merged);
            try {
              localStorage.setItem(CTA_CACHE_KEY, JSON.stringify(merged));
            } catch {}
          }
        } catch (err) {
          console.warn("Using default CTA banner content:", err);
        }
      }

      loadCtaData();
    }
  }, [initialData]);

  return (
    <section className="surface-night grain relative isolate overflow-hidden py-28 lg:py-40">
      {/* Oversized faded mark + brand light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -bottom-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand-600/30 blur-[140px]" />
        <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-accent-500/15 blur-[120px]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/brand/clickpoint-mark.webp"
          alt=""
          width={740}
          height={502}
          loading="lazy"
          className="absolute -right-[12%] bottom-[-18%] w-[70vw] max-w-[900px] rotate-[-8deg] opacity-[0.06] lg:w-[52vw]"
        />
      </div>

      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {ctaData.badge && <span className="bracket-label text-white/75">{ctaData.badge}</span>}

          <h2 className="display-lg mt-8 max-w-5xl text-white">
<MaskReveal>
            {ctaData.title || "Let's Build Your Next"}{" "}
            <span className="text-accent-500">{ctaData.titleHighlight || "Breakthrough Product"}</span>
          </MaskReveal>
</h2>

          <div className="mt-12 grid gap-8 border-t border-white/10 pt-10 lg:grid-cols-12 lg:items-center">
            <p className="max-w-xl text-[16px] leading-relaxed text-white/65 sm:text-[18px] lg:col-span-6">
              {ctaData.subtitle || "Partner with our engineering team to design, build, and launch software systems that outperform."}
            </p>
            <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end">
              <a href={ctaData.buttonLink || "/contact"} className="btn-pill btn-pill-accent">
                {ctaData.buttonText || "Schedule Technical Consultation"}
                <span className="btn-pill-icon">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>
              {(ctaData.secondaryButtonText || !ctaData.buttonText) && (
                <a href={ctaData.secondaryButtonLink || "/case-studies"} className="btn-pill btn-pill-ghost">
                  {ctaData.secondaryButtonText || "Explore Case Studies"}
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
