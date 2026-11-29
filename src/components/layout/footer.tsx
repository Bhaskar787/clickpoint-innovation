"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Linkedin, Twitter, Instagram, Youtube, ArrowUpRight } from "lucide-react";
import { DEFAULT_LANDING_DATA, DEFAULT_FOOTER_DATA } from "@/data/default-landing-data";
import { useSiteData } from "@/components/common/theme-provider";

const FOOTER_CACHE_KEY = "clickpoint_footer_cache_v2";

function getCachedFooterData() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(FOOTER_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const WORDMARK = "Clickpoint";

function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const setSpot = (x: string, y: string) => {
    ref.current?.style.setProperty("--mx", x);
    ref.current?.style.setProperty("--my", y);
  };
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="wordmark select-none overflow-hidden"
      onPointerMove={(e) => setSpot(`${e.clientX}px`, `${e.clientY}px`)}
      onPointerLeave={() => setSpot("-999px", "-999px")}
    >
      <p className="container whitespace-nowrap font-display text-[clamp(4rem,17vw,16rem)] font-semibold uppercase leading-[0.8] tracking-[-0.05em]">
        {Array.from(WORDMARK).map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ y: "70%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.9, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="wm-letter">{ch}</span>
          </motion.span>
        ))}
      </p>
    </div>
  );
}

interface FooterProps {
  initialData?: any;
}

export default function Footer({ initialData }: FooterProps = {}) {
  const { footer: contextFooter } = useSiteData();
  const effectiveInitial = initialData || contextFooter;

  const [footerData, setFooterData] = useState<any>(
    () => effectiveInitial || getCachedFooterData() || DEFAULT_LANDING_DATA.footerData || DEFAULT_FOOTER_DATA
  );

  useEffect(() => {
    if (effectiveInitial) {
      setFooterData(effectiveInitial);
      try {
        localStorage.setItem(FOOTER_CACHE_KEY, JSON.stringify(effectiveInitial));
      } catch {}
    }
  }, [effectiveInitial]);

  useEffect(() => {
    if (!initialData) {
      async function loadDynamicFooter() {
        try {
          const res = await fetch("/api/landing");
          const json = await res.json();
          if (json.success && json.data && (json.data.footer || json.data.footerData)) {
            const data = json.data.footer || json.data.footerData;
            const merged = { ...DEFAULT_FOOTER_DATA, ...data };
            setFooterData(merged);
            try {
              localStorage.setItem(FOOTER_CACHE_KEY, JSON.stringify(merged));
            } catch {}
          }
        } catch (err) {
          console.warn("Using fallback footer data:", err);
        }
      }
      loadDynamicFooter();
    }
  }, [initialData]);

  const socialIcons = [
    { icon: Linkedin, label: "LinkedIn", href: footerData.socialLinks?.linkedin || "#" },
    { icon: Twitter, label: "X (Twitter)", href: footerData.socialLinks?.twitter || "#" },
    { icon: Instagram, label: "Instagram", href: footerData.socialLinks?.instagram || "#" },
    { icon: Youtube, label: "YouTube", href: footerData.socialLinks?.youtube || "#" },
  ];

  const columns = Array.isArray(footerData.columns) && footerData.columns.length > 0
    ? footerData.columns
    : DEFAULT_FOOTER_DATA.columns;

  const copyrightText = footerData.copyrightText || `© ${new Date().getFullYear()} Clickpoint Innovation Technologies. All rights reserved.`;

  const bottomLinks = Array.isArray(footerData.bottomLinks) && footerData.bottomLinks.length > 0
    ? footerData.bottomLinks
    : DEFAULT_FOOTER_DATA.bottomLinks;

  return (
    <footer className="surface-night relative isolate overflow-hidden border-t border-white/[0.06] pt-20 lg:pt-28">
      <div className="container">
        {/* Discovery prompt */}
        <div className="flex flex-col gap-8 border-b border-white/10 pb-14 lg:flex-row lg:items-end lg:justify-between lg:pb-20">
          <p className="display-md max-w-2xl text-white">
            Ready to kick-start a <span className="text-accent-500">discovery session?</span>
          </p>
          <Link href="/contact" className="btn-pill btn-pill-light self-start lg:self-auto">
            Speak to us
            <span className="btn-pill-icon">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>

        <div className="grid gap-14 py-14 lg:grid-cols-12 lg:py-20">
          {/* Brand & Socials Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center" aria-label="Clickpoint Innovations — home">
              {footerData.logoUrl ? (
                <Image
                  src={footerData.logoUrl}
                  alt={footerData.logoText || "Clickpoint Innovations"}
                  width={1236}
                  height={317}
                  unoptimized
                  className="h-10 w-auto"
                />
              ) : (
                <span className="font-display text-xl font-semibold text-white">
                  {footerData.logoText || "Clickpoint Innovations"}
                </span>
              )}
            </Link>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/60">
              {footerData.description || "An AI-first digital partner helping ambitious teams design, build, and scale software that compounds."}
            </p>
            <div className="mt-8 flex items-center gap-2.5">
              {socialIcons.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-accent-500 hover:bg-accent-500 hover:text-night"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Columns Grid */}
          <div
            className={`grid gap-10 lg:col-span-8 ${
              columns.length >= 4
                ? "grid-cols-2 md:grid-cols-4"
                : columns.length === 3
                ? "grid-cols-2 sm:grid-cols-3"
                : "grid-cols-2"
            }`}
          >
            {columns.map((col: any, idx: number) => (
              <nav key={col.title || idx} aria-label={col.title}>
                <h4 className="eyebrow mb-5 text-white/45">{col.title}</h4>
                <ul className="space-y-3.5">
                  {Array.isArray(col.links) && col.links.map((link: any, lIdx: number) => (
                    <li key={link.label || lIdx}>
                      <Link
                        href={link.href || "#"}
                        className="group inline-flex items-center gap-1.5 text-[15px] text-white/75 transition-colors hover:text-white"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 text-accent-400" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </div>

      {/* Oversized outlined wordmark: letters rise in, lift on hover, and a logo-coloured
          flashlight follows the pointer to fill them */}
      <FooterWordmark />

      <div className="container">
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 sm:flex-row">
          <p className="text-[13px] text-white/50">{copyrightText}</p>
          <div className="flex flex-wrap justify-center gap-6 text-[13px] text-white/50">
            {bottomLinks.map((link: any, idx: number) => (
              <Link key={idx} href={link.href || "#"} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
