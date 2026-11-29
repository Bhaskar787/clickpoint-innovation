"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Zap,
  CheckCircle2,
  Calculator,
  ArrowRight,
  Globe,
  Sparkles,
  Layers,
  Code2,
  Compass,
  Terminal,
  Laptop,
  Shield,
  Bot,
  Cpu,
  Boxes,
  FolderGit2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_LANDING_DATA,
  DEFAULT_TABLET_SHOWCASE_DATA,
  TabletShowcaseConfig,
} from "@/data/default-landing-data";
import { SHOWCASE_PROJECTS, ShowcaseProject } from "@/data/showcase-projects";
import { TabletFrame } from "@/components/sections/tablet-frame";
import { EmbeddedBrowser } from "@/components/browser/embedded-browser";
import { LiveProjectList } from "@/components/browser/live-project-list";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// useLayoutEffect runs before the browser paints (no visible jump); fall back to
// useEffect on the server to avoid React's SSR warning.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Single source of truth for the tablet's starting pose.
// IMPORTANT: GSAP composes transforms as translate -> rotateZ -> rotateY -> rotateX -> scale.
// The old CSS string used a different order (scale -> rotateX -> rotateY -> rotateZ), which
// produces a *different* matrix, so the tablet visibly snapped when GSAP took over after hydration.
const TABLET_INITIAL = { x: 105, y: 0, scale: 0.68, rotateX: 12, rotateY: -16, rotateZ: 2.5 };
// Showcase variant (used below the cinematic hero): the tablet starts tipped back and rises flat.
const TABLET_INITIAL_SHOWCASE = { x: -25, y: 40, scale: 0.84, rotateX: 22, rotateY: 0, rotateZ: 0 };
const poseToCss = (p: typeof TABLET_INITIAL) =>
  `translate3d(${p.x}px, ${p.y}px, 0px) rotate(${p.rotateZ}deg) rotateY(${p.rotateY}deg) rotateX(${p.rotateX}deg) scale(${p.scale})`;
const TABLET_INITIAL_CSS = poseToCss(TABLET_INITIAL);
const TABLET_INITIAL_SHOWCASE_CSS = poseToCss(TABLET_INITIAL_SHOWCASE);

export function TabletBadgeIcon({ name, className }: { name?: string; className?: string }) {
  switch (name?.toLowerCase()) {
    case "globe":
      return <Globe className={className} />;
    case "zap":
      return <Zap className={className} />;
    case "layers":
      return <Layers className={className} />;
    case "code":
    case "code2":
      return <Code2 className={className} />;
    case "compass":
      return <Compass className={className} />;
    case "terminal":
      return <Terminal className={className} />;
    case "laptop":
      return <Laptop className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "bot":
      return <Bot className={className} />;
    case "cpu":
      return <Cpu className={className} />;
    case "boxes":
      return <Boxes className={className} />;
    case "git":
    case "foldergit2":
      return <FolderGit2 className={className} />;
    case "sparkles":
    default:
      return <Sparkles className={className} />;
  }
}

interface ScrollTabletExperienceProps {
  initialData?: any;
  initialTabletData?: TabletShowcaseConfig;
  /**
   * "hero": original first-screen experience (hero copy left, tilted tablet right).
   * "showcase": no hero copy — used under the cinematic hero as the live-projects section.
   */
  variant?: "hero" | "showcase";
}

export default function ScrollTabletExperience({ initialData, initialTabletData, variant = "hero" }: ScrollTabletExperienceProps = {}) {
  const isShowcase = variant === "showcase";
  const initialPose = isShowcase ? TABLET_INITIAL_SHOWCASE : TABLET_INITIAL;
  // GSAP Container & Animation Element Refs
  const experienceContainerRef = useRef<HTMLDivElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const heroLeftRef = useRef<HTMLDivElement>(null);
  const tabletWrapperRef = useRef<HTMLDivElement>(null);
  const developerImageRef = useRef<HTMLDivElement>(null);
  const browserScreenRef = useRef<HTMLDivElement>(null);
  const browserExplorationStageRef = useRef<HTMLDivElement>(null);
  const projectRailRef = useRef<HTMLDivElement>(null);
  const explorationHeaderRef = useRef<HTMLDivElement>(null);
  const ambientFloorGlowRef = useRef<HTMLDivElement>(null);
  const contactShadowRef = useRef<HTMLDivElement>(null);

  // Dynamic Tablet Showcase Configuration State
  const [tabletConfig, setTabletConfig] = useState<TabletShowcaseConfig>(
    initialTabletData || DEFAULT_TABLET_SHOWCASE_DATA
  );

  const projectsList =
    tabletConfig?.projects && tabletConfig.projects.length > 0
      ? tabletConfig.projects
      : SHOWCASE_PROJECTS;

  // Active Project State (for the embedded browser & external list)
  const [activeProject, setActiveProject] = useState<ShowcaseProject>(() => {
    if (tabletConfig?.defaultProjectId) {
      const match = projectsList.find((p) => p.id === tabletConfig.defaultProjectId);
      if (match) return match;
    }
    return projectsList[0] || SHOWCASE_PROJECTS[0];
  });

  // Sync active project if projects change in CMS
  useEffect(() => {
    if (tabletConfig?.projects && tabletConfig.projects.length > 0) {
      const exists = tabletConfig.projects.some((p) => p.id === activeProject.id);
      if (!exists) {
        const fallback =
          tabletConfig.projects.find((p) => p.id === tabletConfig.defaultProjectId) ||
          tabletConfig.projects[0];
        if (fallback) setActiveProject(fallback);
      }
    }
  }, [tabletConfig, activeProject.id]);

  // The embedded browser only starts loading its first site once the visitor starts scrolling,
  // so the "Connecting to Live Project..." state is actually seen inside the tablet.
  const [browserActive, setBrowserActive] = useState(false);
  const browserActiveRef = useRef(false);
  const activateBrowser = () => {
    if (browserActiveRef.current) return;
    browserActiveRef.current = true;
    setBrowserActive(true);
  };

  // Interactivity state for Estimator in Hero
  const [projectScope, setProjectScope] = useState<"mvp" | "scale">("mvp");

  // Dynamic Landing Content State
  const [heroData, setHeroData] = useState<any>(initialData || null);

  // Dynamic Testimonial Ratings State
  const [ratingStats, setRatingStats] = useState<{
    avgRating: string;
    totalReviews: number;
    avatars: { initials: string; avatarUrl?: string; name: string }[];
  }>({
    avgRating: "4.9",
    totalReviews: 50,
    avatars: [
      { initials: "AK", name: "Alex K." },
      { initials: "SR", name: "Sarah R." },
      { initials: "MP", name: "Marcus P." },
      { initials: "EK", name: "Elena K." },
    ],
  });

  // Fetch dynamic Hero & Tablet showcase landing configuration & real testimonials
  useEffect(() => {
    async function loadDynamicHeroData() {
      try {
        const landingRes = await fetch("/api/landing");
        const landingJson = await landingRes.json();
        if (landingJson.success && landingJson.data) {
          if (landingJson.data.hero) {
            setHeroData({
              ...DEFAULT_LANDING_DATA.hero,
              ...landingJson.data.hero,
            });
          }
          if (landingJson.data.tabletShowcase) {
            setTabletConfig({
              ...DEFAULT_TABLET_SHOWCASE_DATA,
              ...landingJson.data.tabletShowcase,
              projects:
                landingJson.data.tabletShowcase.projects && landingJson.data.tabletShowcase.projects.length > 0
                  ? landingJson.data.tabletShowcase.projects
                  : DEFAULT_TABLET_SHOWCASE_DATA.projects,
            });
          }
        }
      } catch (err) {
        console.warn("Using default landing data:", err);
      }

      try {
        const testimonialsRes = await fetch("/api/testimonials");
        const testimonialsJson = await testimonialsRes.json();
        if (testimonialsJson.success && testimonialsJson.data) {
          const list = testimonialsJson.data.testimonials || [];
          if (list.length > 0) {
            const sumRating = list.reduce((acc: number, item: any) => acc + (item.rating || 5), 0);
            const avg = (sumRating / list.length).toFixed(1);
            const clientAvatars = list.slice(0, 4).map((t: any) => ({
              initials: (t.name || t.clientName || "CL").slice(0, 2).toUpperCase(),
              avatarUrl: t.avatarUrl || t.avatar || t.imageUrl,
              name: t.name || t.clientName || "Client",
            }));

            setRatingStats({
              avgRating: avg,
              totalReviews: list.length,
              avatars: clientAvatars,
            });
          }
        }
      } catch (err) {
        // Keep initial ratingStats
      }

      // Content may have changed height -> re-measure pin positions after React commits
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    loadDynamicHeroData();

    // BroadcastChannel sync across tabs for instant admin preview
    const handleBroadcast = (e: MessageEvent) => {
      if (e.data) {
        if (e.data.hero) setHeroData(e.data.hero);
        if (e.data.tabletShowcase) {
          setTabletConfig(e.data.tabletShowcase);
        }
      }
    };

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel("clickpoint-landing-sync");
      channel.addEventListener("message", handleBroadcast);
    } catch {}

    return () => {
      if (channel) {
        channel.removeEventListener("message", handleBroadcast);
        channel.close();
      }
    };
  }, []);

  // Keep active project in sync if projects list is updated
  useEffect(() => {
    if (projectsList.length > 0 && !projectsList.some((p) => p.id === activeProject.id)) {
      setActiveProject(projectsList[0]);
    }
  }, [projectsList, activeProject.id]);

  const currentHero = heroData || initialData || DEFAULT_LANDING_DATA.hero;
  const imageUrl =
    currentHero.mediaUrl ||
    currentHero.imageUrl ||
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80";

  const mvpWeeks = Number(currentHero.estimatorMvpWeeks) || 3;
  const scaleWeeks = Number(currentHero.estimatorScaleWeeks) || 8;
  const estimatedWeeks = projectScope === "mvp" ? mvpWeeks : scaleWeeks;
  const pillars = currentHero.pillars || DEFAULT_LANDING_DATA.hero.pillars;

  // Master GSAP ScrollTrigger Sequence
  useIsomorphicLayoutEffect(() => {
    // The scrubbed timeline animates from its start pose toward wherever the page is scrolled.
    // If the browser restores a mid-page scroll position on refresh, the tablet visibly "flies"
    // from the hero pose to that point. Start from the top instead.
    if (typeof window !== "undefined" && !isShowcase) {
      if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
      }
      window.scrollTo(0, 0);
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // DESKTOP EXPERIENCE (>= 1024px)
      mm.add("(min-width: 1024px)", () => {
        if (!experienceContainerRef.current || !pinStageRef.current || !tabletWrapperRef.current) {
          return;
        }

        // Check prefers-reduced-motion
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (prefersReducedMotion) {
          // If reduced motion requested, set straight static position
          gsap.set(tabletWrapperRef.current, {
            x: -25,
            y: 12,
            scale: 1,
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            z: 0,
            skewX: 0,
            skewY: 0,
          });
          gsap.set(tabletWrapperRef.current.querySelector(".tablet-3d-tilted"), { "--tablet-extrude": 0 });
          activateBrowser();
          gsap.set(developerImageRef.current, { autoAlpha: 0 });
          gsap.set(browserScreenRef.current, { autoAlpha: 1, pointerEvents: "auto" });
          gsap.set(projectRailRef.current, { autoAlpha: 1, pointerEvents: "auto", x: 0 });
          gsap.set(explorationHeaderRef.current, { autoAlpha: 1, y: 0 });
          return;
        }

        // Initial 3D Isometric State on Right Column of Hero
        // Strictly contained inside right margin matching navbar Quick Enquiry button
        // NOTE: no transformPerspective here - the parent wrapper already sets perspective: 1200.
        // Adding it again stacked two perspectives and shifted the tablet on hydration.
        // Explicitly zero the components GSAP would otherwise "inherit" by decomposing the CSS matrix.
        // Without skewX/skewY: 0, a leftover ~1.8deg skewX survived to the final flat pose and made
        // the tablet look sheared/tilted.
        gsap.set(tabletWrapperRef.current, {
          ...initialPose,
          z: 0,
          xPercent: 0,
          yPercent: 0,
          skewX: 0,
          skewY: 0,
          transformStyle: "preserve-3d",
        });

        const tabletFrameEl = tabletWrapperRef.current.querySelector<HTMLElement>(".tablet-3d-tilted");
        if (tabletFrameEl) gsap.set(tabletFrameEl, { "--tablet-extrude": 1 });

        gsap.set(developerImageRef.current, { autoAlpha: 1 });
        gsap.set(browserScreenRef.current, { autoAlpha: 0 });
        gsap.set(projectRailRef.current, { autoAlpha: 0, x: -35 });
        // In showcase mode the section header is the first thing visitors see, so it starts visible
        gsap.set(explorationHeaderRef.current, isShowcase ? { autoAlpha: 1, y: 0 } : { autoAlpha: 0, y: -15 });
        gsap.set(ambientFloorGlowRef.current, { scale: 1, opacity: 0.5 });
        gsap.set(contactShadowRef.current, { scaleX: 1, opacity: 0.65 });

        // Master ScrollTrigger timeline with scrub
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: experienceContainerRef.current,
            start: "top top",
            end: isShowcase ? "+=2000" : "+=2600",
            pin: pinStageRef.current,
            scrub: 1.1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            // Start connecting to the first site as soon as the morph begins
            onUpdate: (self) => {
              if (self.progress > 0.06) activateBrowser();
            },
          },
        });

        // ════════════════════════════════════════════════════════════════
        // Phase 1: Morph from Hero to Centered iPad Browser (0.00 -> 0.35)
        // ════════════════════════════════════════════════════════════════
        tl.to(
          heroLeftRef.current,
          {
            autoAlpha: 0,
            y: -50,
            duration: 0.28,
            ease: "power2.inOut",
          },
          0
        )
          .to(
            tabletWrapperRef.current,
            {
              x: -25, // Smoothly glides beside project rail with clean ~70px gap
              y: 12,
              scale: 1, // Smoothly expands to bigger size filling exploration stage (Image 2)
              rotateX: 0,
              rotateY: 0,
              rotateZ: 0,
              skewX: 0,
              skewY: 0,
              duration: 0.28, // fully flat well before the pinned "hold" phase starts
              ease: "power2.inOut",
            },
            0
          )
          // Fade the 3D slab thickness/shadow out with the tilt so the flat tablet looks flat
          .to(
            tabletFrameEl,
            {
              "--tablet-extrude": 0,
              duration: 0.28,
              ease: "power2.inOut",
            },
            0
          )
          // Cross-fade developer image into iPad Browser
          .to(
            developerImageRef.current,
            {
              autoAlpha: 0,
              duration: 0.22,
              ease: "power1.inOut",
            },
            0.12
          )
          .to(
            browserScreenRef.current,
            {
              autoAlpha: 1,
              pointerEvents: "auto",
              duration: 0.25,
              ease: "power1.inOut",
            },
            0.15
          )
          // Reveal Exploration Header & Side Project Rail
          .to(
            explorationHeaderRef.current,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.25,
              ease: "power2.out",
            },
            0.18
          )
          .to(
            projectRailRef.current,
            {
              autoAlpha: 1,
              pointerEvents: "auto",
              x: 0,
              duration: 0.3,
              ease: "power2.out",
            },
            0.18
          )
          // Enhance Ambient Floor Glow for Centered Browser
          .to(
            ambientFloorGlowRef.current,
            {
              scale: 1.4,
              opacity: 0.8,
              duration: 0.35,
            },
            0
          )
          .to(
            contactShadowRef.current,
            {
              scaleX: 1.25,
              opacity: 0.45,
              duration: 0.35,
            },
            0
          )

          // ════════════════════════════════════════════════════════════════
          // Phase 2: Pinned Exploration Hold Range (0.35 -> 0.85)
          // Pinned hold so visitor can interact, click links & switch projects
          // ════════════════════════════════════════════════════════════════
          .to({}, { duration: 0.5 })

          // ════════════════════════════════════════════════════════════════
          // Phase 3: Smooth Exit Transition to next page section (0.85 -> 1.0)
          // ════════════════════════════════════════════════════════════════
          .to(
            tabletWrapperRef.current,
            // Showcase: stay on screen and scroll away with the page (fading left a blank pinned screen)
            isShowcase
              ? { scale: 1, yPercent: 0, autoAlpha: 1, duration: 0.15 }
              : {
                  scale: 0.96,
                  yPercent: -8,
                  autoAlpha: 0,
                  duration: 0.15,
                  ease: "power1.in",
                },
            0.85
          )
          .to(
            projectRailRef.current,
            isShowcase
              ? { autoAlpha: 1, x: 0, duration: 0.12 }
              : {
                  autoAlpha: 0,
                  pointerEvents: "none",
                  x: -25,
                  duration: 0.12,
                },
            0.85
          )
          .to(
            browserScreenRef.current,
            { pointerEvents: isShowcase ? "auto" : "none", duration: 0.05 },
            0.85
          )
          .to(
            explorationHeaderRef.current,
            isShowcase ? { autoAlpha: 1, y: 0, duration: 0.12 } : { autoAlpha: 0, y: -20, duration: 0.12 },
            0.85
          );

        // Refresh ScrollTrigger after initial hydration/render settles on hard refresh
        const refresh = () => ScrollTrigger.refresh();
        const refreshTimer = setTimeout(refresh, 120);
        window.addEventListener("load", refresh);
        (document as any).fonts?.ready?.then(refresh);

        return () => {
          clearTimeout(refreshTimer);
          window.removeEventListener("load", refresh);
        };
      });
    }, experienceContainerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={experienceContainerRef}
      id={isShowcase ? "live-work" : undefined}
      className="relative w-full overflow-hidden transition-colors duration-300 bg-slate-50 dark:bg-[#070A18] text-slate-900 dark:text-slate-100"
    >
      {/* Background Graphic Grid */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0000000a_1px,transparent_1px),linear-gradient(to_bottom,#0000000a_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff0d_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0d_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_60%,transparent_100%)]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[550px] w-[850px] rounded-full bg-gradient-to-tr from-violet-600/25 via-indigo-600/20 to-blue-500/10 dark:from-violet-600/30 dark:via-indigo-500/20 dark:to-purple-500/15 blur-[130px]" />
      </div>

      {/* ══════════════════════════════════════════════════════════════
          DESKTOP & PINNED STAGE (GSAP ScrollTrigger on lg+)
          ══════════════════════════════════════════════════════════════ */}
      <div
        ref={pinStageRef}
        className="hidden lg:flex min-h-screen w-full relative flex-col justify-center items-center overflow-hidden pt-20 pb-12"
      >
        {/* 1. Live Exploration Header (Revealed on Scroll in Phase 2) */}
        <div
          ref={explorationHeaderRef}
          className={cn(
            "absolute top-[96px] sm:top-[104px] lg:top-[108px] left-0 right-0 z-30 pointer-events-none",
            !isShowcase && "opacity-0 invisible"
          )}
          style={isShowcase ? undefined : { opacity: 0, visibility: "hidden" }}
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl text-left pointer-events-auto">
              <div className="section-badge mb-2.5 inline-flex items-center gap-1.5 rounded-xs border border-violet-200/80 dark:border-white/[0.08] bg-violet-50 dark:bg-white/[0.04] px-2.5 py-1 text-violet-600 dark:text-violet-300 text-[12px] font-semibold uppercase tracking-[0.06em]">
                <TabletBadgeIcon name={tabletConfig?.badgeIcon} className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
                <span>{tabletConfig?.badge || "Interactive Production Sandbox"}</span>
              </div>
              <h2 className="section-title text-ink dark:text-white text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight">
                {tabletConfig?.title || "Explore Deployed"}{" "}
                <span className="text-violet-600 dark:text-[#FF9B00] whitespace-nowrap">
                  {tabletConfig?.titleHighlight || "Architectures Live"}
                </span>
              </h2>
              <p className="mt-2 section-subtitle text-ink/70 dark:text-slate-300 text-xs sm:text-sm">
                {tabletConfig?.subtitle || "Browse real websites and web applications directly inside the embedded iPad or select any deployed project from the list."}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Main Container with Hero Left Column & Tablet Center */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 w-full relative flex items-center justify-between">
          {/* ================= HERO LEFT COLUMN (Visible at scroll 0) ================= */}
          <div ref={heroLeftRef} className={cn("w-full max-w-[520px] lg:max-w-[530px] z-20 space-y-5", isShowcase && "hidden")}>
            {/* Top Badge */}
            <div className="inline-flex max-w-full">
              <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-xs border border-violet-200/80 bg-violet-50/90 dark:border-white/[0.08] dark:bg-white/[0.04] px-3.5 py-1 text-fluid-2xs font-semibold uppercase tracking-[0.06em] text-violet-600 dark:text-violet-300">
                <Zap className="h-3.5 w-3.5 shrink-0 text-violet-600 dark:text-violet-300 animate-pulse" />
                <span className="break-words">{currentHero.badge || "Next-Gen Engineering Studio"}</span>
                {currentHero.badgeSubtext && (
                  <>
                    <span className="hidden h-1 w-1 shrink-0 rounded-full bg-violet-400 dark:bg-violet-500 min-[400px]:inline-block" />
                    <span className="text-violet-600 dark:text-violet-300 font-medium break-words lowercase">
                      {currentHero.badgeSubtext}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Main Headline */}
            <h1 className="hero-title text-slate-900 dark:text-white">
              {currentHero.title || "Empowering Business with"}{" "}
              <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-violet-600 dark:from-orange-400 dark:via-amber-400 dark:to-violet-400 bg-clip-text text-transparent">
                {currentHero.titleHighlight || "Clickpoint Precision"}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="max-w-[640px] hero-subtitle text-slate-600 dark:text-slate-300 font-normal">
              {currentHero.subtitle ||
                "We build high-performance web apps, scalable cloud platforms, and custom enterprise AI solutions tailored to drive exponential business growth."}
            </p>

            {/* Value Pillars */}
            {pillars && pillars.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-slate-700 dark:text-slate-300 font-medium">
                {pillars.map((pillarText: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0" />
                    <span>{pillarText}</span>
                  </div>
                ))}
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a href={currentHero.primaryCtaLink || "/contact"}>
                <Button variant="primary" size="default" className="rounded-sm shadow-xs font-semibold gap-2">
                  <span>{currentHero.primaryCtaText || "Schedule Consultation"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <a href={currentHero.secondaryCtaLink || "/case-studies"}>
                <Button variant="outline" size="default" className="rounded-sm font-semibold">
                  <span>{currentHero.secondaryCtaText || "Explore Our Work"}</span>
                </Button>
              </a>
            </div>

            {/* Instant Estimator Widget */}
            <div className="p-4 sm:p-5 rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.02] backdrop-blur-md shadow-xs max-w-lg">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800/80">
                <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Calculator className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                  <span>Instant Development Estimator</span>
                </span>
                <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40 px-2 py-0.5 rounded-xs border border-violet-100 dark:border-violet-900/40">
                  {estimatedWeeks} Weeks Avg. Delivery
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left">
                <button
                  type="button"
                  onClick={() => setProjectScope("mvp")}
                  className={cn(
                    "p-2.5 rounded-xs border transition-all text-left cursor-pointer",
                    projectScope === "mvp"
                      ? "border-violet-500 bg-violet-50/70 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 shadow-2xs"
                      : "border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 text-slate-600 dark:text-slate-400"
                  )}
                >
                  <div className="font-bold text-xs">AI MVP / Prototype</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Fast {mvpWeeks}-4 week launch
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setProjectScope("scale")}
                  className={cn(
                    "p-2.5 rounded-xs border transition-all text-left cursor-pointer",
                    projectScope === "scale"
                      ? "border-violet-500 bg-violet-50/70 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 shadow-2xs"
                      : "border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 text-slate-600 dark:text-slate-400"
                  )}
                >
                  <div className="font-bold text-xs">Full Enterprise Product</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Scalable Architecture
                  </div>
                </button>
              </div>
            </div>

            {/* Verified Reviews Social Proof */}
            <div className="pt-2 flex items-center gap-3">
              <div className="flex -space-x-2">
                {ratingStats.avatars.map((avatar, idx) => (
                  <div
                    key={idx}
                    className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-white dark:border-[#070A18] flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-300 shadow-2xs overflow-hidden"
                  >
                    {avatar.avatarUrl ? (
                      <img src={avatar.avatarUrl} alt={avatar.name} className="h-full w-full object-cover" />
                    ) : (
                      <span>{avatar.initials}</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                <span className="font-bold text-slate-900 dark:text-white">
                  {ratingStats.avgRating} / 5.0 Rating
                </span>{" "}
                ({ratingStats.totalReviews}+ Verified Reviews)
              </div>
            </div>
          </div>

          {/* ================= SIDE PROJECT LINKS (Revealed on Scroll beside iPad) ================= */}
          <div
            ref={projectRailRef}
            className="absolute left-4 sm:left-6 lg:left-8 top-[255px] bottom-16 w-[220px] z-20 pointer-events-none opacity-0 invisible flex items-center"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <LiveProjectList
              projects={projectsList}
              title={tabletConfig?.projectsTitle || "Deployed Systems"}
              activeProject={activeProject}
              onSelectProject={(p) => setActiveProject(p)}
              className="w-full"
            />
          </div>
        </div>

        {/* ================= THE ANIMATED TABLET BROWSER CONTAINER ================= */}
          {/* Now a direct child of the pinned stage (not of the hero-copy column), so it is centred on the
              viewport-high stage and cannot shift when the hero text height changes. */}
          <div className="absolute inset-0 pt-20 pb-12 pointer-events-none">
          <div
            className="container mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-end"
            style={{ perspective: 1200 }}
          >
            <div
              ref={tabletWrapperRef}
              className={cn(
                "relative w-full lg:max-w-[660px] xl:max-w-[760px] 2xl:max-w-[820px] pointer-events-auto select-none",
                !isShowcase && "hero-tablet-initial-3d"
              )}
              style={{
                transformStyle: "preserve-3d",
                transformOrigin: "50% 50%",
                willChange: "transform",
                transform: isShowcase ? TABLET_INITIAL_SHOWCASE_CSS : TABLET_INITIAL_CSS,
              }}
            >
              {/* Ambient Floor Glow */}
              <div
                ref={ambientFloorGlowRef}
                className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 w-[88%] h-16 bg-gradient-to-r from-violet-500/20 via-indigo-500/25 to-purple-500/15 dark:from-violet-600/50 dark:via-indigo-500/60 dark:to-purple-600/40 blur-2xl dark:blur-3xl rounded-[100%]"
                aria-hidden="true"
              />

              {/* Soft Floor Contact Shadow */}
              <div
                ref={contactShadowRef}
                className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-[82%] h-6 bg-slate-900/15 dark:bg-black/75 blur-md dark:blur-xl rounded-[100%]"
                aria-hidden="true"
              />

              {/* Tablet Unibody Titanium Hardware Frame */}
              <TabletFrame
                className="tablet-3d-tilted shadow-2xl"
                aspectRatio="aspect-[16/10]"
                showCamera={true}
                showButtons={true}
              >
                {/* Layer 1: Original Developer Photo (Phase 1 Initial State) */}
                <div
                  ref={developerImageRef}
                  className="absolute inset-0 w-full h-full z-10 transition-opacity duration-300 opacity-100"
                  style={{ opacity: 1, visibility: "visible" }}
                >
                  <img
                    src={imageUrl}
                    alt="Click Point Engineering"
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Layer 2: Interactive iPad Web Browser (Phase 2 & 3 Exploration State) */}
                <div
                  ref={browserScreenRef}
                  className="absolute inset-0 w-full h-full z-10 opacity-0 invisible pointer-events-none"
                  style={{ opacity: 0, visibility: "hidden" }}
                >
                  <EmbeddedBrowser
                    initialUrl={activeProject.liveUrl}
                    activeProjectName={activeProject.name}
                    active={browserActive}
                  />
                </div>
              </TabletFrame>
            </div>
          </div>
          </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          MOBILE & TABLET VIEW (< 1024px)
          Streamlined stacked layout without horizontal overflow
          ══════════════════════════════════════════════════════════════ */}
      <div className="lg:hidden w-full pt-20 pb-16 space-y-10">
        {/* Mobile Hero Content */}
        <div className={cn("container mx-auto px-4 sm:px-6", isShowcase && "hidden")}>
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center gap-2 rounded-xs border border-violet-200/80 dark:border-white/[0.08] bg-violet-50/80 dark:bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">
              <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
              <span>{currentHero.badge || "NEXT-GEN ENGINEERING STUDIO"}</span>
            </div>

            <h1 className="hero-title text-slate-900 dark:text-white">
              {currentHero.title || "Empowering Business with"}{" "}
              <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-violet-600 bg-clip-text text-transparent">
                {currentHero.titleHighlight || "Clickpoint Precision"}
              </span>
            </h1>

            <p className="hero-subtitle text-slate-600 dark:text-slate-300 font-normal">
              {currentHero.subtitle ||
                "We build high-performance web apps, scalable cloud platforms, and custom enterprise AI solutions tailored to drive exponential business growth."}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a href={currentHero.primaryCtaLink || "/contact"}>
                <Button variant="primary" size="default" className="rounded-sm shadow-xs font-semibold gap-1.5">
                  <span>{currentHero.primaryCtaText || "Schedule Consultation"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <a href={currentHero.secondaryCtaLink || "/case-studies"}>
                <Button variant="outline" size="default" className="rounded-sm font-semibold">
                  <span>{currentHero.secondaryCtaText || "Explore Our Work"}</span>
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Mobile Centered iPad Mini-Browser */}
        <div className="container mx-auto px-4 sm:px-6">
          <div className="mb-4 text-left space-y-1">
            <div className="section-badge mb-2 inline-flex items-center gap-1.5 rounded-xs border border-violet-200/80 dark:border-white/[0.08] bg-violet-50 dark:bg-white/[0.04] px-2.5 py-1 text-violet-600 dark:text-violet-300 text-[11px] font-semibold uppercase tracking-[0.06em]">
              <TabletBadgeIcon name={tabletConfig?.badgeIcon} className="h-3 w-3 text-violet-600 dark:text-violet-300" />
              <span>{tabletConfig?.badge || "Interactive Production Sandbox"}</span>
            </div>
            <h3 className="section-title text-xl font-bold text-slate-900 dark:text-white">
              {tabletConfig?.title || "Explore Deployed"}{" "}
              <span className="text-violet-600 dark:text-[#FF9B00]">
                {tabletConfig?.titleHighlight || "Architectures Live"}
              </span>
            </h3>
            <p className="section-subtitle text-xs text-slate-600 dark:text-slate-400">
              {tabletConfig?.subtitle || "Browse real applications inside the embedded iPad or select any deployed project below."}
            </p>
          </div>

          <div className="relative w-full max-w-[620px] mx-auto">
            <TabletFrame
              aspectRatio="aspect-[16/11]"
              showCamera={true}
              showButtons={false}
              className="shadow-xl"
            >
              <EmbeddedBrowser
                initialUrl={activeProject.liveUrl}
                activeProjectName={activeProject.name}
              />
            </TabletFrame>
          </div>
        </div>

        {/* Mobile Project Selector Below Tablet */}
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-[620px] mx-auto">
            <LiveProjectList
              projects={projectsList}
              title={tabletConfig?.projectsTitle || "Deployed Systems"}
              activeProject={activeProject}
              onSelectProject={(p) => setActiveProject(p)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}