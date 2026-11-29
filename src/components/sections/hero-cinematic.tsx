"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Star } from "lucide-react";
import { DEFAULT_LANDING_DATA } from "@/data/default-landing-data";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Fixed positions keep SSR and client markup identical (no random() during render)
const STARS = [
  [8, 14, 0], [18, 72, 1.2], [27, 34, 2.1], [36, 88, 0.6], [44, 12, 3.1], [52, 58, 1.8],
  [61, 26, 2.6], [69, 80, 0.3], [77, 44, 3.4], [84, 16, 1.1], [91, 66, 2.3], [96, 38, 0.9],
  [13, 48, 2.8], [57, 92, 1.5], [73, 8, 3.8], [33, 6, 2.4],
];

// Where the CMS pillars sit around the orbit (percent of the stage box)
const CHIP_POSITIONS = [
  { top: "10%", left: "62%", delay: "0s" },
  { top: "48%", left: "-6%", delay: "-2s" },
  { top: "84%", left: "46%", delay: "-4s" },
];

interface HeroCinematicProps {
  initialData?: any;
  rating?: { average: string; count: number };
}

/** Letters rise one by one inside a mask. */
function Letters({ text, baseDelay, step = 45 }: { text: string; baseDelay: number; step?: number }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          className="inline-block animate-rise"
          style={{ animationDelay: `${baseDelay + i * step}ms`, whiteSpace: "pre" }}
        >
          {ch}
        </span>
      ))}
    </>
  );
}

/**
 * The brand word. When it reads "Click Point"/"Clickpoint", a cursor flies in and *clicks*
 * "CLICK" (the word presses, a ripple goes out), then an amber *point* pops in after "POINT".
 */
function BrandWord({ text }: { text: string }) {
  const match = text.match(/^(click)\s*(point)$/i);
  if (!match) {
    return (
      <span className="block overflow-hidden pb-[0.05em]">
        <Letters text={text} baseDelay={250} />
      </span>
    );
  }
  const [, click, point] = match;
  return (
    <span className="relative inline-block">
      <span className="block overflow-hidden pb-[0.05em]">
        <span className="click-word inline-block">
          <Letters text={click} baseDelay={250} />
        </span>
        <span className="inline-block">
          <Letters text={point} baseDelay={250 + click.length * 45} />
        </span>
        {/* reserves room for the point, which sits outside the mask so its pulse isn't clipped */}
        <span className="inline-block w-[0.24em]" aria-hidden="true" />
      </span>
      <span className="point-dot" style={{ position: "absolute", right: "0.02em", bottom: "0.15em" }} aria-hidden="true" />
      {/* Cursor + click ripple, positioned over "CLICK" */}
      <span className="cursor-ripple" style={{ left: "27%", top: "56%" }} aria-hidden="true" />
      <svg
        className="hero-cursor"
        style={{ left: "27%", top: "56%" }}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d="M4.2 2.6 19.6 10a.8.8 0 0 1-.1 1.5l-6.2 1.9-2.6 6.1a.8.8 0 0 1-1.5-.1L3.1 3.6a.8.8 0 0 1 1.1-1Z"
          fill="#ffffff"
          stroke="#05070F"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * Cinematic hero: dark stage, oversized animated brand word on the left, and the Clickpoint
 * mark assembling itself inside an orbit on the right (separate columns, so they never collide).
 * Content comes from the CMS `hero` record. Entrance motion is CSS (runs on first paint and
 * waits for the welcome intro); GSAP adds scroll parallax; the pointer tilts the orbit stage.
 */
export default function HeroCinematic({ initialData, rating }: HeroCinematicProps) {
  const [hero, setHero] = useState<any>(initialData || DEFAULT_LANDING_DATA.hero);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Live preview from the admin Landing Page editor
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel("clickpoint-landing-sync");
      channel.onmessage = (e) => {
        if (e.data?.hero) setHero({ ...DEFAULT_LANDING_DATA.hero, ...e.data.hero });
      };
    } catch {}
    return () => {
      try {
        channel?.close();
      } catch {}
    };
  }, []);

  // Pointer tilt for the orbit stage (fine pointers only, motion allowed)
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const fine = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!fine.matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = section.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        stage.style.setProperty("--rx", x.toFixed(3));
        stage.style.setProperty("--ry", y.toFixed(3));
      });
    };
    const onLeave = () => {
      stage.style.setProperty("--rx", "0");
      stage.style.setProperty("--ry", "0");
    };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!sectionRef.current) return;
        const st = { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(stageRef.current, { yPercent: 14, ease: "none", scrollTrigger: st });
        gsap.to(contentRef.current, { yPercent: -8, opacity: 0.2, ease: "none", scrollTrigger: { ...st } });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const title: string = hero.title || DEFAULT_LANDING_DATA.hero.title;
  const highlight: string = (hero.titleHighlight || DEFAULT_LANDING_DATA.hero.titleHighlight || "").trim();
  const words = highlight.split(/\s+/).filter(Boolean);
  const lineOne = words.length > 1 ? words.slice(0, -1).join(" ") : highlight;
  const lineTwo = words.length > 1 ? words[words.length - 1] : "";
  const pillars: string[] = (hero.pillars || DEFAULT_LANDING_DATA.hero.pillars || []).slice(0, 3);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className="hero-anim surface-night grain relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* ── Background field ─────────────────────────────────────────── */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-[20%] right-[-10%] h-[80vmin] w-[80vmin] animate-blob rounded-full bg-brand-600/30 blur-[130px]" />
        <div className="absolute bottom-[-25%] left-[-10%] h-[60vmin] w-[60vmin] animate-blob rounded-full bg-brand-800/40 blur-[120px] [animation-delay:-4s]" />
        <div className="absolute right-[18%] top-[45%] h-[34vmin] w-[34vmin] animate-blob rounded-full bg-accent-500/15 blur-[110px] [animation-delay:-8s]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:80px_80px] [mask-image:radial-gradient(ellipse_70%_60%_at_65%_45%,#000_20%,transparent_100%)]" />
        {STARS.map(([x, y, d], i) => (
          <span key={i} className="star" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />
      </div>

      <div className="container relative flex flex-1 flex-col pt-24 sm:pt-28 lg:pt-28">
        <div className="grid flex-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* ── Copy column ──────────────────────────────────────────── */}
          <div ref={contentRef} className="order-2 pb-6 lg:order-1 lg:col-span-7 lg:pb-0">
            <span className="bracket-label animate-fade-up text-white/80 [animation-delay:100ms]">
              {hero.badge || "Next-Gen Engineering Studio"}
              {hero.badgeSubtext && (
                <span className="ml-3 hidden text-accent-400 sm:inline">· {hero.badgeSubtext}</span>
              )}
            </span>

            <h1 className="mt-8 lg:mt-10">
              <span className="sr-only">
                {title} {highlight}
              </span>
              <span aria-hidden="true" className="block animate-fade-up text-[15px] font-normal tracking-normal text-white/70 [animation-delay:200ms] sm:text-lg">
                {title}
              </span>
              <span
                aria-hidden="true"
                className="mt-3 block font-display font-semibold uppercase leading-[0.88] tracking-[-0.045em] text-white [overflow-wrap:anywhere] text-[clamp(3rem,15vw,5.75rem)] lg:text-[clamp(4.5rem,8.2vw,8.5rem)]"
              >
                <BrandWord text={lineOne} />
                {lineTwo && (
                  <span className="block overflow-hidden pb-[0.06em] text-accent-500">
                    <Letters text={lineTwo} baseDelay={250 + lineOne.length * 45 + 80} step={40} />
                  </span>
                )}
              </span>
            </h1>

            <p className="mt-7 max-w-xl animate-fade-up text-[15px] leading-relaxed text-white/70 [animation-delay:900ms] sm:text-[17px]">
              {hero.subtitle || DEFAULT_LANDING_DATA.hero.subtitle}
            </p>

            <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:1000ms]">
              <a href={hero.primaryCtaLink || "/contact"} className="btn-pill btn-pill-light">
                {hero.primaryCtaText || "Start Your Project"}
                <span className="btn-pill-icon">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>
              {hero.secondaryCtaText && (
                <a href={hero.secondaryCtaLink || "/case-studies"} className="btn-pill btn-pill-ghost">
                  {hero.secondaryCtaText}
                </a>
              )}
            </div>
          </div>

          {/* ── Orbit stage with the assembling mark ─────────────────── */}
          <div className="order-1 lg:order-2 lg:col-span-5">
            <div
              ref={stageRef}
              aria-hidden="true"
              className="relative mx-auto aspect-square w-[min(78vw,340px)] [perspective:1200px] sm:w-[min(70vw,440px)] lg:w-full lg:max-w-[560px]"
            >
              <div
                className="absolute inset-0 transition-transform duration-500 ease-out [transform-style:preserve-3d]"
                style={{ transform: "rotateX(calc(var(--ry, 0) * -7deg)) rotateY(calc(var(--rx, 0) * 9deg))" }}
              >
                <div className="mark-halo absolute inset-[16%] rounded-full" />
                <svg viewBox="0 0 600 600" className="absolute inset-0 h-full w-full animate-fade-up [animation-delay:150ms]">
                  <defs>
                    <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#92A6EC" stopOpacity="0.6" />
                      <stop offset="55%" stopColor="#ffffff" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#FF9B00" stopOpacity="0.55" />
                    </linearGradient>
                  </defs>
                  <g className="animate-spin-slow" style={{ transformBox: "view-box", transformOrigin: "300px 300px" }}>
                    <circle cx="300" cy="300" r="290" fill="none" stroke="url(#hero-ring)" strokeWidth="1.2" />
                    <circle cx="300" cy="10" r="5" fill="#FF9B00" />
                    <circle cx="10" cy="300" r="3" fill="#92A6EC" />
                  </g>
                  <g className="animate-spin-slower" style={{ transformBox: "view-box", transformOrigin: "300px 300px" }}>
                    <circle cx="300" cy="300" r="236" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="2 10" />
                    <circle cx="536" cy="300" r="3.5" fill="#ffffff" fillOpacity="0.8" />
                  </g>
                  <circle cx="300" cy="300" r="182" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
                </svg>

                {/* Mark: C + ring + arrow layers assemble, then the ring "clicks" */}
                <div
                  className="absolute left-[15%] right-[15%] top-1/2 -translate-y-1/2"
                  style={{ aspectRatio: "740 / 502", transform: "translateY(-50%) translateZ(40px)" }}
                >
                  <span className="mark-ripple" />
                  <span className="mark-ripple" />
                  <div className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: "translate(calc(var(--rx, 0) * -8px), calc(var(--ry, 0) * -6px))" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/brand/mark-c.webp" alt="" width={740} height={502} fetchPriority="high" className="mark-layer mark-layer-c drop-shadow-[0_20px_50px_rgba(34,57,169,0.6)]" />
                  </div>
                  <div className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: "translate(calc(var(--rx, 0) * 8px), calc(var(--ry, 0) * 6px))" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/brand/mark-ring.webp" alt="" width={740} height={502} fetchPriority="high" className="mark-layer mark-layer-ring drop-shadow-[0_20px_50px_rgba(255,155,0,0.35)]" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/brand/mark-arrow.webp" alt="" width={740} height={502} fetchPriority="high" className="mark-layer mark-layer-arrow" />
                  </div>
                </div>

                {/* CMS pillars as glass chips riding the orbit (desktop) */}
                {pillars.map((p, i) => (
                  <div
                    key={i}
                    className="absolute hidden -translate-x-1/2 -translate-y-1/2 lg:block"
                    style={{ top: CHIP_POSITIONS[i]?.top, left: CHIP_POSITIONS[i]?.left, transform: "translate(-50%, -50%) translateZ(70px)" }}
                  >
                    <div className="animate-fade-up" style={{ animationDelay: `${1500 + i * 150}ms` }}>
                      <span
                        className="orbit-chip flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-[12px] font-medium text-white/85 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] backdrop-blur-md"
                        style={{ animationDelay: CHIP_POSITIONS[i]?.delay }}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
                        {p}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom rail: pillars (mobile) · social proof · scroll cue ── */}
        <div className="animate-fade-up [animation-delay:1200ms]">
          <div className="flex flex-col gap-4 border-t border-white/10 py-5 sm:flex-row sm:items-center sm:justify-between">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/60 sm:text-[12px] lg:hidden">
              {pillars.map((p, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-accent-500" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
            <p className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-white/50 lg:block">
              Kathmandu <span className="text-accent-500">·</span> Building for the world
            </p>
            <div className="flex items-center gap-6">
              {rating && rating.count > 0 && (
                <p className="flex items-center gap-2 text-[12px] text-white/70">
                  <span className="flex gap-0.5" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-accent-500 text-accent-500" />
                    ))}
                  </span>
                  <span className="font-semibold text-white">{rating.average}/5</span>
                  <span>from {rating.count} verified reviews</span>
                </p>
              )}
              <a
                href="#value"
                className="hidden items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-white md:flex"
              >
                Scroll
                <span className="relative block h-8 w-px overflow-hidden bg-white/15" aria-hidden="true">
                  <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-white" />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
