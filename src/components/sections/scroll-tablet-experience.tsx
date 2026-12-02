"use client";

import { useState, useEffect, useLayoutEffect, useRef, RefObject } from "react";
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
  DEFAULT_EXPLORE_MORE_BUTTON,
  TabletShowcaseConfig,
} from "@/data/default-landing-data";
import { SHOWCASE_PROJECTS, ShowcaseProject } from "@/data/showcase-projects";
import { DeviceShell, useAutoDevice, DEVICE_VIRTUAL_WIDTH, DeviceType } from "@/components/browser/device-frames";
import { EmbeddedBrowser } from "@/components/browser/embedded-browser";
import { BootScreen, PowerOnHand, PowerCursorHome, createPowerSequence, usePowerRefs, PowerRefs } from "@/components/browser/device-power-on";
import { LiveProjectList } from "@/components/browser/live-project-list";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ShowcaseBadgeIcon } from "@/components/ui/showcase-badge-icon";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ============================================================================
   HERO SHOWCASE BADGES  (Admin -> Hero Section -> Hero Right Media Showcase)
   - Top-left badge: stays BEHIND the tablet (z-10) and slides out upward.
   - Bottom-right badge: travels BEHIND the tablet (z-10) down under the bottom
     bezel, then hands off to a FRONT layer (z-30) that arcs up & forward to
     overlap the bottom-right corner cleanly.
   ============================================================================ */
const HERO_BADGE_CSS = `
@keyframes hero-badge-float-top {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -6px, 0); }
}
@keyframes hero-badge-float-bottom {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, 6px, 0); }
}
.hero-badge-float-top { animation: hero-badge-float-top 6s ease-in-out infinite; }
.hero-badge-float-bottom { animation: hero-badge-float-bottom 6.5s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .hero-badge-float-top, .hero-badge-float-bottom { animation: none; }
}
`;

const heroBadgeIntroStatus: Record<string, "playing" | "done"> = {};
const HERO_BADGE_HIDDEN_STYLE = { opacity: 0, visibility: "hidden" as const };

function HeroBadgeChipView({
  label,
  value,
  tone,
  icon,
  className,
}: {
  label?: string;
  value: string;
  tone: "live" | "ai";
  icon?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border p-2.5 pr-4 backdrop-blur-xl",
        "border-slate-200/80 bg-white/95 shadow-[0_20px_44px_-12px_rgba(79,70,229,0.28)]",
        "dark:border-white/15 dark:bg-[#141737]/95 dark:shadow-[0_20px_44px_-12px_rgba(0,0,0,0.85)]",
        className
      )}
    >
      <span
        className={cn(
          "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white",
          tone === "live"
            ? "bg-gradient-to-br from-emerald-400 to-teal-600 shadow-[0_6px_14px_-4px_rgba(16,185,129,0.6)]"
            : "bg-gradient-to-br from-violet-500 to-indigo-600 shadow-[0_6px_14px_-4px_rgba(99,102,241,0.6)]"
        )}
      >
        <ShowcaseBadgeIcon
          name={icon}
          fallback={tone === "live" ? "activity" : "sparkles"}
          className="h-4 w-4"
        />
        {tone === "live" && (
          <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-[#141737]" />
          </span>
        )}
      </span>
      <span className="min-w-0 leading-tight">
        {label && (
          <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {label}
          </span>
        )}
        <span className="block truncate text-[14px] font-bold text-slate-900 dark:text-white">
          {value}
        </span>
      </span>
    </div>
  );
}

/** Bottom-right badge: slides down behind the tablet (under-edge) then hands off to a front arc that overlaps the corner. */
function BottomRightWrapAroundBadge({
  hero,
  ready,
}: {
  hero: any;
  ready: boolean;
}) {
  const id = "bottom-right";
  const brValue = hero?.showcaseBadgeBottomRight?.trim();
  const backOuterRef = useRef<HTMLDivElement>(null);
  const frontOuterRef = useRef<HTMLDivElement>(null);
  const frontFloatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!brValue) return;
    const backEl = backOuterRef.current;
    const frontEl = frontOuterRef.current;
    if (!backEl || !frontEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (heroBadgeIntroStatus[id] === "done" || reduced) {
      heroBadgeIntroStatus[id] = "done";
      gsap.set(backEl, { autoAlpha: 0 });
      gsap.set(frontEl, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotateZ: 0 });
      frontFloatRef.current?.classList.add("hero-badge-float-bottom");
      return;
    }
    if (!ready) return;

    heroBadgeIntroStatus[id] = "playing";
    gsap.set(backEl, { autoAlpha: 0, x: -22, y: -26, scale: 0.86, rotateZ: 3 });
    gsap.set(frontEl, { autoAlpha: 0, x: 10, y: 34, scale: 0.94, rotateZ: 2 });

    const tl = gsap.timeline({ delay: 0.48 });

    // 1. Slide down behind the tablet toward the bottom edge
    tl.to(backEl, {
      autoAlpha: 1,
      x: 10,
      y: 34,
      scale: 0.94,
      rotateZ: 2,
      duration: 0.48,
      ease: "power2.inOut",
    })
      // 2. Seamless handoff at the bottom lip: back fades out as front appears over the lower edge
      .set(backEl, { autoAlpha: 0 })
      .set(frontEl, { autoAlpha: 1 })
      // 3. Arc up & forward in front of the tablet to overlap the bottom-right corner
      .to(frontEl, {
        x: 0,
        y: 0,
        scale: 1,
        rotateZ: 0,
        duration: 0.56,
        ease: "back.out(1.4)",
        onComplete: () => {
          heroBadgeIntroStatus[id] = "done";
          frontFloatRef.current?.classList.add("hero-badge-float-bottom");
        },
      });

    return () => {
      tl.kill();
    };
  }, [ready, brValue]);

  if (!brValue) return null;

  const chip = (
    <HeroBadgeChipView
      tone="ai"
      icon={hero?.showcaseBadgeBottomRightIcon}
      label={hero?.showcaseBadgeBottomRightLabel}
      value={brValue}
    />
  );

  return (
    <>
      {/* Behind-the-tablet pass (z-10) */}
      <div className="hero-showcase-badge-layer pointer-events-none absolute inset-0 z-10 hidden pt-20 pb-12 lg:block">
        <div className="container mx-auto flex h-full items-center justify-end px-4 sm:px-6 lg:px-8">
          <div className="relative aspect-[16/10] w-full lg:max-w-[660px] xl:max-w-[760px] 2xl:max-w-[820px]">
            <div
              className="absolute left-1/2 top-1/2 h-[68%] w-[68%]"
              style={{
                transform: `translate(calc(-50% + ${TABLET_INITIAL.x}px), calc(-50% + ${TABLET_INITIAL.y}px))`,
              }}
            >
              <div className="absolute -bottom-[24px] -right-[16px]">
                <div ref={backOuterRef} style={HERO_BADGE_HIDDEN_STYLE} className="will-change-transform">
                  {chip}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Front-of-tablet overlapping finish (z-30) */}
      <div className="hero-showcase-badge-layer pointer-events-none absolute inset-0 z-30 hidden pt-20 pb-12 lg:block">
        <div className="container mx-auto flex h-full items-center justify-end px-4 sm:px-6 lg:px-8">
          <div className="relative aspect-[16/10] w-full lg:max-w-[660px] xl:max-w-[760px] 2xl:max-w-[820px]">
            <div
              className="absolute left-1/2 top-1/2 h-[68%] w-[68%]"
              style={{
                transform: `translate(calc(-50% + ${TABLET_INITIAL.x}px), calc(-50% + ${TABLET_INITIAL.y}px))`,
              }}
            >
              <div className="absolute -bottom-[24px] -right-[16px]">
                <div ref={frontOuterRef} style={HERO_BADGE_HIDDEN_STYLE} className="will-change-transform">
                  <div ref={frontFloatRef}>{chip}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/** Top-left badge: rises out from behind the tablet's top edge, then hands off to a front layer (z-30) that drops down and forward to overlap the top-left corner. */
function TopLeftBadgeLayer({ hero, ready }: { hero: any; ready: boolean }) {
  const id = "top-left";
  const tlValue = hero?.showcaseBadgeTopLeft?.trim();
  const backOuterRef = useRef<HTMLDivElement>(null);
  const frontOuterRef = useRef<HTMLDivElement>(null);
  const frontFloatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tlValue) return;
    const backEl = backOuterRef.current;
    const frontEl = frontOuterRef.current;
    if (!backEl || !frontEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (heroBadgeIntroStatus[id] === "done" || reduced) {
      heroBadgeIntroStatus[id] = "done";
      gsap.set(backEl, { autoAlpha: 0 });
      gsap.set(frontEl, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotateZ: 0 });
      frontFloatRef.current?.classList.add("hero-badge-float-top");
      return;
    }
    if (!ready) return;

    heroBadgeIntroStatus[id] = "playing";
    // Start fully tucked BEHIND the tablet (pushed down into the tablet area, hidden by it)
    gsap.set(backEl, { autoAlpha: 1, x: 8, y: 64, scale: 0.88, rotateZ: 2 });
    gsap.set(frontEl, { autoAlpha: 0, x: -6, y: -34, scale: 0.96, rotateZ: -2 });

    const tl = gsap.timeline({ delay: 0.4 });

    // 1. Rise out from behind the tablet's top edge, up into the open space above it
    tl.to(backEl, {
      x: -6,
      y: -34,
      scale: 0.96,
      rotateZ: -2,
      duration: 0.55,
      ease: "power2.out",
    })
      // 2. Seamless handoff at the apex: back copy hides, front copy takes over in the same spot
      .set(backEl, { autoAlpha: 0 })
      .set(frontEl, { autoAlpha: 1 })
      // 3. Drop down & forward IN FRONT of the tablet, landing on the top-left corner
      .to(frontEl, {
        x: 0,
        y: 0,
        scale: 1,
        rotateZ: 0,
        duration: 0.6,
        ease: "back.out(1.5)",
        onComplete: () => {
          heroBadgeIntroStatus[id] = "done";
          frontFloatRef.current?.classList.add("hero-badge-float-top");
        },
      });

    return () => {
      tl.kill();
    };
  }, [ready, tlValue]);

  if (!tlValue) return null;

  const chip = (
    <HeroBadgeChipView
      tone="live"
      icon={hero?.showcaseBadgeTopLeftIcon}
      label={hero?.showcaseBadgeTopLeftLabel}
      value={tlValue}
    />
  );

  const renderLayer = (zClass: string, inner: React.ReactNode) => (
    <div
      className={cn(
        "hero-showcase-badge-layer pointer-events-none absolute inset-0 hidden pt-20 pb-12 lg:block",
        zClass
      )}
    >
      <div className="container mx-auto flex h-full items-center justify-end px-4 sm:px-6 lg:px-8">
        <div className="relative aspect-[16/10] w-full lg:max-w-[660px] xl:max-w-[760px] 2xl:max-w-[820px]">
          <div
            className="absolute left-1/2 top-1/2 h-[68%] w-[68%]"
            style={{
              transform: `translate(calc(-50% + ${TABLET_INITIAL.x}px), calc(-50% + ${TABLET_INITIAL.y}px))`,
            }}
          >
            <div className="absolute -top-[40px] left-[2%]">{inner}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Behind-the-tablet pass (z-10) */}
      {renderLayer(
        "z-10",
        <div ref={backOuterRef} style={HERO_BADGE_HIDDEN_STYLE} className="will-change-transform">
          {chip}
        </div>
      )}

      {/* Front-of-tablet overlapping finish (z-30) */}
      {renderLayer(
        "z-30",
        <div ref={frontOuterRef} style={HERO_BADGE_HIDDEN_STYLE} className="will-change-transform">
          <div ref={frontFloatRef}>{chip}</div>
        </div>
      )}
    </>
  );
}

/** Mobile / small tablets: both badges in one static row under the device. */
function HeroShowcaseBadgesRow({ hero }: { hero: any }) {
  const tlValue = hero?.showcaseBadgeTopLeft?.trim();
  const brValue = hero?.showcaseBadgeBottomRight?.trim();
  if (!tlValue && !brValue) return null;
  return (
    <div className="mx-auto flex max-w-[620px] flex-wrap gap-3">
      {tlValue && <HeroBadgeChipView tone="live" icon={hero?.showcaseBadgeTopLeftIcon} label={hero?.showcaseBadgeTopLeftLabel} value={tlValue} />}
      {brValue && <HeroBadgeChipView tone="ai" icon={hero?.showcaseBadgeBottomRightIcon} label={hero?.showcaseBadgeBottomRightLabel} value={brValue} />}
    </div>
  );
}

const TABLET_INITIAL = { x: 105, y: 0, scale: 0.68, rotateX: 12, rotateY: -16, rotateZ: 2.5 };
const TABLET_INITIAL_CSS = `translate3d(${TABLET_INITIAL.x}px, ${TABLET_INITIAL.y}px, 0px) rotate(${TABLET_INITIAL.rotateZ}deg) rotateY(${TABLET_INITIAL.rotateY}deg) rotateX(${TABLET_INITIAL.rotateX}deg) scale(${TABLET_INITIAL.scale})`;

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
}

export default function ScrollTabletExperience({ initialData, initialTabletData }: ScrollTabletExperienceProps = {}) {
  const experienceContainerRef = useRef<HTMLDivElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const heroLeftRef = useRef<HTMLDivElement>(null);
  const tabletWrapperRef = useRef<HTMLDivElement>(null);
  const developerImageRef = useRef<HTMLDivElement>(null);
  const browserScreenRef = useRef<HTMLDivElement>(null);
  const projectRailRef = useRef<HTMLDivElement>(null);
  const explorationHeaderRef = useRef<HTMLDivElement>(null);
  const ambientFloorGlowRef = useRef<HTMLDivElement>(null);
  const contactShadowRef = useRef<HTMLDivElement>(null);
  const mobileDeviceRef = useRef<HTMLDivElement>(null);
  const mobileImageRef = useRef<HTMLDivElement>(null);
  const mobileBrowserRef = useRef<HTMLDivElement>(null);
  const didInitialScrollReset = useRef(false);
  const desktopPower = usePowerRefs();
  const mobilePower = usePowerRefs();

  const [tabletConfig, setTabletConfig] = useState<TabletShowcaseConfig>(
    initialTabletData || DEFAULT_TABLET_SHOWCASE_DATA
  );

  const exploreMore = { ...DEFAULT_EXPLORE_MORE_BUTTON, ...(tabletConfig?.exploreMoreButton || {}) };
  const exploreMoreAction = exploreMore.enabled ? exploreMore : null;

  const projectsList =
    tabletConfig?.projects && tabletConfig.projects.length > 0
      ? tabletConfig.projects
      : SHOWCASE_PROJECTS;

  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    if (tabletConfig?.defaultProjectId && projectsList.some((p) => p.id === tabletConfig.defaultProjectId)) {
      return tabletConfig.defaultProjectId;
    }
    return projectsList[0]?.id || SHOWCASE_PROJECTS[0].id;
  });

  const activeProject: ShowcaseProject =
    projectsList.find((p) => p.id === activeProjectId) ||
    projectsList.find((p) => p.id === tabletConfig?.defaultProjectId) ||
    projectsList[0] ||
    SHOWCASE_PROJECTS[0];

  const setActiveProject = (p: ShowcaseProject) => setActiveProjectId(p.id);

  const { device: autoDevice, ready: deviceReady, isCompact } = useAutoDevice();
  const previewDevice: DeviceType = autoDevice;

  const [browserActive, setBrowserActive] = useState(false);
  const browserActiveRef = useRef(false);
  const activateBrowser = () => {
    if (browserActiveRef.current) return;
    browserActiveRef.current = true;
    setBrowserActive(true);
  };

  const [projectScope, setProjectScope] = useState<"mvp" | "scale">("mvp");
  const [heroData, setHeroData] = useState<any>(initialData || null);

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

  useEffect(() => {
    async function loadDynamicHeroData() {
      try {
        const landingRes = await fetch("/api/landing", { cache: "no-store" });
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
      } catch {}

      requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    loadDynamicHeroData();

    const handleVisibility = () => {
      if (document.visibilityState === "visible") loadDynamicHeroData();
    };
    document.addEventListener("visibilitychange", handleVisibility);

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
      document.removeEventListener("visibilitychange", handleVisibility);
      if (channel) {
        channel.removeEventListener("message", handleBroadcast);
        channel.close();
      }
    };
  }, []);

  const currentHero = heroData || initialData || DEFAULT_LANDING_DATA.hero;
  const imageUrl =
    currentHero.mediaUrl ||
    currentHero.imageUrl ||
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80";

  const mvpWeeks = Number(currentHero.estimatorMvpWeeks) || 3;
  const scaleWeeks = Number(currentHero.estimatorScaleWeeks) || 8;
  const estimatedWeeks = projectScope === "mvp" ? mvpWeeks : scaleWeeks;
  const pillars = currentHero.pillars || DEFAULT_LANDING_DATA.hero.pillars;

  useIsomorphicLayoutEffect(() => {
    if (typeof window !== "undefined") {
      if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
      }
      if (!didInitialScrollReset.current) {
        didInitialScrollReset.current = true;
        window.scrollTo(0, 0);
      }
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        if (!experienceContainerRef.current || !pinStageRef.current || !tabletWrapperRef.current) {
          return;
        }

        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const badgeLayers = gsap.utils.toArray<HTMLElement>(".hero-showcase-badge-layer", pinStageRef.current);

        if (prefersReducedMotion) {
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
          gsap.set(badgeLayers, { autoAlpha: 0 });
          gsap.set(desktopPower.boot.current, { autoAlpha: 0 });
          gsap.set(browserScreenRef.current, { autoAlpha: 1, pointerEvents: "auto" });
          gsap.set(projectRailRef.current, { autoAlpha: 1, pointerEvents: "auto", x: 0 });
          gsap.set(explorationHeaderRef.current, { autoAlpha: 1, y: 0 });
          return;
        }

        const initialPose = TABLET_INITIAL;
        const initialExtrude = 1;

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
        if (tabletFrameEl) gsap.set(tabletFrameEl, { "--tablet-extrude": initialExtrude });

        gsap.set(developerImageRef.current, { autoAlpha: 1 });
        gsap.set(badgeLayers, { autoAlpha: 1 });
        gsap.set(browserScreenRef.current, { autoAlpha: 0 });
        gsap.set(projectRailRef.current, { autoAlpha: 0, x: -35 });
        gsap.set(explorationHeaderRef.current, { autoAlpha: 0, y: -15 });
        gsap.set(ambientFloorGlowRef.current, { scale: 1, opacity: 0.5 });
        gsap.set(contactShadowRef.current, { scaleX: 1, opacity: 0.65 });

        const power = createPowerSequence({
          device: previewDevice,
          refs: desktopPower,
          browser: browserScreenRef.current,
          onStart: activateBrowser,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: experienceContainerRef.current,
            start: "top top",
            end: "+=2600",
            pin: pinStageRef.current,
            scrub: 1.1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const t = self.progress * tl.duration();
              if (t > 0.4) power.start();
              else if (t < 0.05) power.reset();
            },
          },
        });

        tl.to(
          badgeLayers,
          { autoAlpha: 0, duration: 0.14, ease: "power2.in" },
          0
        )
          .to(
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
              x: -25,
              y: 12,
              scale: 1,
              rotateX: 0,
              rotateY: 0,
              rotateZ: 0,
              skewX: 0,
              skewY: 0,
              duration: 0.28,
              ease: "power2.inOut",
            },
            0
          )
          .to(
            tabletFrameEl,
            {
              "--tablet-extrude": 0,
              duration: 0.28,
              ease: "power2.inOut",
            },
            0
          )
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
          .to({}, { duration: 0.5 })
          .to({}, { duration: 0.02 });

        const refresh = () => ScrollTrigger.refresh();
        const refreshTimer = setTimeout(refresh, 120);
        window.addEventListener("load", refresh);
        (document as any).fonts?.ready?.then(refresh);

        return () => {
          clearTimeout(refreshTimer);
          window.removeEventListener("load", refresh);
        };
      });

      mm.add("(max-width: 1023px)", () => {
        if (!mobileDeviceRef.current || !mobileImageRef.current || !mobileBrowserRef.current) return;

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) {
          activateBrowser();
          gsap.set(mobileImageRef.current, { autoAlpha: 0 });
          gsap.set(mobilePower.boot.current, { autoAlpha: 0 });
          gsap.set(mobileBrowserRef.current, { autoAlpha: 1, pointerEvents: "auto" });
          return;
        }

        gsap.set(mobileDeviceRef.current, { transformPerspective: 1000, rotateX: 12, scale: 0.92, transformOrigin: "50% 60%" });
        gsap.set(mobileImageRef.current, { autoAlpha: 1 });

        const power = createPowerSequence({
          device: previewDevice,
          refs: mobilePower,
          browser: mobileBrowserRef.current,
          onStart: activateBrowser,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: mobileDeviceRef.current,
            start: "top 88%",
            end: "top 22%",
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (self.progress > 0.4) power.start();
              else if (self.progress < 0.1) power.reset();
            },
          },
        });

        tl.to(mobileDeviceRef.current, { rotateX: 0, scale: 1, ease: "none", duration: 1 }, 0)
          .to(mobileImageRef.current, { autoAlpha: 0, ease: "none", duration: 0.35 }, 0.15);

        const refresh = () => ScrollTrigger.refresh();
        const t = setTimeout(refresh, 150);
        return () => clearTimeout(t);
      });
    }, experienceContainerRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewDevice, deviceReady]);

  const renderDeviceLayers = (
    imageRef: RefObject<HTMLDivElement>,
    browserRef: RefObject<HTMLDivElement>,
    browserIsActive: boolean,
    power: PowerRefs
  ) => (
    <>
      <div
        ref={imageRef}
        className="absolute inset-0 w-full h-full z-10 transition-opacity duration-300 opacity-100"
        style={{ opacity: 1, visibility: "visible" }}
      >
        <img src={imageUrl} alt="Click Point Engineering" className="h-full w-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
      </div>

      <BootScreen refs={power} />

      <div
        ref={browserRef}
        className={`absolute inset-0 w-full h-full z-10 opacity-0 invisible pointer-events-none ${
          previewDevice === "phone" ? "pt-8 bg-slate-50 dark:bg-[#0c1020]" : ""
        }`}
        style={{ opacity: 0, visibility: "hidden" }}
      >
        <EmbeddedBrowser
          initialUrl={activeProject.liveUrl}
          activeProjectName={activeProject.name}
          active={browserIsActive}
          projects={projectsList}
          virtualWidth={DEVICE_VIRTUAL_WIDTH[previewDevice]}
          compact={previewDevice === "phone"}
        />
      </div>
    </>
  );

  return (
    <div
      ref={experienceContainerRef}
      className="relative w-full overflow-hidden transition-colors duration-300 bg-[#ffffff] dark:bg-[#0b0d22] text-slate-900 dark:text-slate-100"
    >
      <style>{HERO_BADGE_CSS}</style>

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0000000a_1px,transparent_1px),linear-gradient(to_bottom,#0000000a_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff0d_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0d_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_60%,transparent_100%)]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[550px] w-[850px] rounded-full bg-gradient-to-tr from-violet-500/[0.09] via-indigo-500/[0.06] to-blue-400/[0.03] dark:from-violet-600/30 dark:via-indigo-500/20 dark:to-purple-500/15 blur-[130px]" />
      </div>

      <div
        ref={pinStageRef}
        className="hidden lg:flex min-h-screen w-full relative flex-col justify-center items-center overflow-hidden pt-20 pb-12"
      >
        <div
          ref={explorationHeaderRef}
          className="absolute top-[96px] sm:top-[104px] lg:top-[108px] left-0 right-0 z-30 pointer-events-none opacity-0 invisible"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl text-left pointer-events-auto">
              <div className="section-badge mb-2.5 inline-flex items-center gap-1.5 rounded-xs border border-violet-200/80 dark:border-white/[0.08] bg-violet-50 dark:bg-white/[0.04] px-2.5 py-1 text-violet-600 dark:text-violet-300 text-[12px] font-semibold uppercase tracking-[0.06em]">
                <TabletBadgeIcon name={tabletConfig?.badgeIcon} className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
                <span>{tabletConfig?.badge || "Interactive Production Sandbox"}</span>
              </div>
              <PowerCursorHome refs={desktopPower} />
              <h2 className="section-title text-ink dark:text-white text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight">
                {tabletConfig?.title || "Explore Deployed"}{" "}
                <span className="text-violet-600 dark:text-[#f58220] whitespace-nowrap">
                  {tabletConfig?.titleHighlight || "Architectures Live"}
                </span>
              </h2>
              <p className="mt-2 section-subtitle text-ink/70 dark:text-slate-300 text-xs sm:text-sm">
                {tabletConfig?.subtitle || "Browse real websites and web applications directly inside the embedded iPad or select any deployed project from the list."}
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 w-full relative flex items-center justify-between">
          <div ref={heroLeftRef} className="w-full max-w-[520px] lg:max-w-[530px] z-20 space-y-5">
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

            <h1 className="hero-title text-slate-900 dark:text-white">
              {currentHero.title || "Empowering Business with"}{" "}
              <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-violet-600 dark:from-orange-400 dark:via-amber-400 dark:to-violet-400 bg-clip-text text-transparent">
                {currentHero.titleHighlight || "Clickpoint Precision"}
              </span>
            </h1>

            <p className="max-w-[640px] hero-subtitle text-slate-600 dark:text-slate-300 font-normal">
              {currentHero.subtitle ||
                "We build high-performance web apps, scalable cloud platforms, and custom enterprise AI solutions tailored to drive exponential business growth."}
            </p>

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

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link href={currentHero.primaryCtaLink || "/contact"}>
                <Button variant="primary" size="default" className="rounded-sm shadow-xs font-semibold gap-2">
                  <span>{currentHero.primaryCtaText || "Schedule Consultation"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href={currentHero.secondaryCtaLink || "/case-studies"}>
                <Button variant="outline" size="default" className="rounded-sm font-semibold">
                  <span>{currentHero.secondaryCtaText || "Explore Our Work"}</span>
                </Button>
              </Link>
            </div>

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

            <div className="pt-2 flex items-center gap-3">
              <div className="flex -space-x-2">
                {ratingStats.avatars.map((avatar, idx) => (
                  <div
                    key={idx}
                    className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-white dark:border-[#0b0d22] flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-300 shadow-2xs overflow-hidden"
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

          <div
            ref={projectRailRef}
            className="absolute left-4 sm:left-6 lg:left-8 top-[252px] bottom-16 w-[220px] z-20 pointer-events-none opacity-0 invisible flex items-start"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <LiveProjectList
              projects={projectsList}
              title={tabletConfig?.projectsTitle || "Deployed Systems"}
              activeProject={activeProject}
              onSelectProject={(p) => setActiveProject(p)}
              action={exploreMoreAction}
              className="w-full"
            />
          </div>
        </div>

        {/* Top-left badge behind tablet (z-10) + bottom-right behind-tablet pass (z-10) */}
        <TopLeftBadgeLayer hero={currentHero} ready={deviceReady} />
        <BottomRightWrapAroundBadge hero={currentHero} ready={deviceReady} />

        {/* Tablet frame (z-20) */}
        <div className="absolute inset-0 z-20 pt-20 pb-12 pointer-events-none">
          <div
            className="container mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-end"
            style={{ perspective: 1200 }}
          >
            <div
              ref={tabletWrapperRef}
              className="relative w-full lg:max-w-[660px] xl:max-w-[760px] 2xl:max-w-[820px] pointer-events-auto select-none hero-tablet-initial-3d"
              style={{
                transformStyle: "preserve-3d",
                transformOrigin: "50% 50%",
                willChange: "transform",
                transform: TABLET_INITIAL_CSS,
              }}
            >
              <div
                ref={ambientFloorGlowRef}
                className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 w-[88%] h-16 bg-gradient-to-r from-violet-500/20 via-indigo-500/25 to-purple-500/15 dark:from-violet-600/50 dark:via-indigo-500/60 dark:to-purple-600/40 blur-2xl dark:blur-3xl rounded-[100%]"
                aria-hidden="true"
              />

              <div
                ref={contactShadowRef}
                className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-[82%] h-6 bg-slate-900/15 dark:bg-black/75 blur-md dark:blur-xl rounded-[100%]"
                aria-hidden="true"
              />

              <DeviceShell
                device={previewDevice}
                frameClassName="tablet-3d-tilted shadow-2xl"
                tabletAspect="aspect-[16/10]"
                showButtons
              >
                {renderDeviceLayers(developerImageRef, browserScreenRef, browserActive && !isCompact, desktopPower)}
              </DeviceShell>
              <PowerOnHand device={previewDevice} refs={desktopPower} />
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE & TABLET VIEW (< 1024px) */}
      <div className="lg:hidden w-full pt-20 pb-16 space-y-10">
        <div className="container mx-auto px-4 sm:px-6">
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

        <div className="container mx-auto px-4 sm:px-6">
          <div className="mb-4 text-left space-y-1">
            <div className="section-badge mb-2 inline-flex items-center gap-1.5 rounded-xs border border-violet-200/80 dark:border-white/[0.08] bg-violet-50 dark:bg-white/[0.04] px-2.5 py-1 text-violet-600 dark:text-violet-300 text-[11px] font-semibold uppercase tracking-[0.06em]">
              <TabletBadgeIcon name={tabletConfig?.badgeIcon} className="h-3 w-3 text-violet-600 dark:text-violet-300" />
              <span>{tabletConfig?.badge || "Interactive Production Sandbox"}</span>
            </div>
            <PowerCursorHome refs={mobilePower} />
            <h3 className="section-title text-xl font-bold text-slate-900 dark:text-white">
              {tabletConfig?.title || "Explore Deployed"}{" "}
              <span className="text-violet-600 dark:text-[#f58220]">
                {tabletConfig?.titleHighlight || "Architectures Live"}
              </span>
            </h3>
            <p className="section-subtitle text-xs text-slate-600 dark:text-slate-400">
              {tabletConfig?.subtitle || "Browse real applications inside the embedded iPad or select any deployed project below."}
            </p>
          </div>

          <div
            ref={mobileDeviceRef}
            className={`relative w-full mx-auto will-change-transform ${
              previewDevice === "phone" ? "max-w-[300px]" : "max-w-[620px]"
            }`}
          >
            {!deviceReady ? (
              <div className="aspect-[16/11] w-full animate-pulse rounded-[28px] bg-slate-200/70 dark:bg-white/5" />
            ) : (
              <>
                <DeviceShell
                  device={previewDevice}
                  frameClassName="shadow-xl"
                  tabletAspect="aspect-[4/3]"
                  showButtons
                >
                  {renderDeviceLayers(mobileImageRef, mobileBrowserRef, browserActive && isCompact, mobilePower)}
                </DeviceShell>
                <PowerOnHand device={previewDevice} refs={mobilePower} />
              </>
            )}
          </div>
        </div>

        <div className="container mx-auto px-4 sm:px-6">
          <HeroShowcaseBadgesRow hero={currentHero} />
        </div>

        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-[620px] mx-auto">
            <LiveProjectList
              projects={projectsList}
              title={tabletConfig?.projectsTitle || "Deployed Systems"}
              activeProject={activeProject}
              onSelectProject={(p) => setActiveProject(p)}
              action={exploreMoreAction}
            />
          </div>
        </div>
      </div>
    </div>
  );
}