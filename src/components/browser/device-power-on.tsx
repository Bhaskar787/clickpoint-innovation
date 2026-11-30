"use client";

import { useEffect, useRef, useState, RefObject } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { Zap } from "lucide-react";
import { useSiteData } from "@/components/common/theme-provider";
import { DEFAULT_NAVBAR_DATA } from "@/data/default-navbar-data";
import type { DeviceType } from "@/components/browser/device-frames";
import { BrandArrowGlyph, CURSOR_TIP, BRAND_CURSOR_SIZE, BRAND_ORANGE, applyBrandCursor } from "@/components/common/brand-arrow";

/* Brand logo: same sources as <Navbar/> (admin dashboard -> Navbar -> Logo), so both always match */
const NAVBAR_CACHE_KEY = "clickpoint_navbar_cache_v2"; // must match navbar.tsx
const SYNC_CHANNEL = "clickpoint-navbar-sync";

interface BrandLogo {
  logoUrl: string;
  brandName: string;
}

const FALLBACK: BrandLogo = {
  logoUrl: DEFAULT_NAVBAR_DATA.logo.logoUrl,
  brandName: DEFAULT_NAVBAR_DATA.logo.brandName,
};

function pick(navbar: any): BrandLogo | null {
  const logo = navbar?.logo;
  if (!logo) return null;
  return {
    logoUrl: typeof logo.logoUrl === "string" ? logo.logoUrl : "",
    brandName: logo.brandName || FALLBACK.brandName,
  };
}

function readCache(): BrandLogo | null {
  try {
    const raw = localStorage.getItem(NAVBAR_CACHE_KEY);
    return raw ? pick(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function useBrandLogo(): BrandLogo {
  const { navbar: contextNavbar } = useSiteData();
  const [logo, setLogo] = useState<BrandLogo>(() => pick(contextNavbar) ?? FALLBACK);

  useEffect(() => {
    let cancelled = false;
    const apply = (navbar: any) => {
      const next = pick(navbar);
      if (next && !cancelled) setLogo(next);
    };

    // cache first (instant), then the network (authoritative)
    const cached = readCache();
    if (cached && !cancelled) setLogo(cached);

    fetch("/api/navbar", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json.navbar) apply(json.navbar);
      })
      .catch(() => {});

    // live updates while the admin edits the logo in another tab
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(SYNC_CHANNEL);
      channel.onmessage = (event) => apply(event.data);
    } catch {}
    const onEvent = (e: Event) => apply((e as CustomEvent).detail);
    window.addEventListener(SYNC_CHANNEL, onEvent);

    return () => {
      cancelled = true;
      try {
        channel?.close();
      } catch {}
      window.removeEventListener(SYNC_CHANNEL, onEvent);
    };
  }, []);

  return logo;
}

/* ────────────────────────────────────────────────────────────────────────────
   "Power on" sequence
   A Click Point mouse pointer rests beside the section badge. When the section
   scrolls in, it flies along a smooth curve to the device's real power button,
   clicks it, the screen wakes up with a boot logo, the live website is revealed
   and the pointer glides back to the badge.

   Clicking the resting pointer turns the visitor's real mouse cursor into the pointer.

   Pieces
     - usePowerRefs()           refs for the pointer, badge slot, button anchor, ripple, boot screen, logo
     - <PowerCursorHome/>       the resting pointer, placed right after the badge text
     - <PowerOnHand/>           button anchor + press ripple (on the device frame) and the flying pointer
                                (rendered in a portal so no transformed ancestor can offset it)
     - <BootScreen/>            the black "waking up" screen, placed INSIDE the screen
     - createPowerSequence()    the GSAP timeline + start/reset logic
   ──────────────────────────────────────────────────────────────────────────── */

export interface PowerRefs {
  /** the flying pointer (position: fixed, in a portal) */
  hand: RefObject<HTMLDivElement>;
  /** slot beside the badge where the pointer rests */
  home: RefObject<HTMLSpanElement>;
  /** zero-size point sitting exactly on the physical power button */
  anchor: RefObject<HTMLDivElement>;
  ripple: RefObject<HTMLDivElement>;
  boot: RefObject<HTMLDivElement>;
  logo: RefObject<HTMLDivElement>;
}

export function usePowerRefs(): PowerRefs {
  return {
    hand: useRef<HTMLDivElement>(null),
    home: useRef<HTMLSpanElement>(null),
    anchor: useRef<HTMLDivElement>(null),
    ripple: useRef<HTMLDivElement>(null),
    boot: useRef<HTMLDivElement>(null),
    logo: useRef<HTMLDivElement>(null),
  };
}

/**
 * The pointer parked beside the badge (gently bobbing until it is sent to the power button).
 * Clicking it turns the visitor's REAL mouse cursor into the Click Point pointer. The pointer itself stays on the
 * badge (the visitor may scroll back up and see it again).
 */
export function PowerCursorHome({ refs, className = "" }: { refs: PowerRefs; className?: string }) {
  const glyphRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const [canTake, setCanTake] = useState(false); // only with a real mouse (not touch)

  useEffect(() => {
    setCanTake(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  useEffect(() => {
    const glyph = glyphRef.current;
    if (!glyph || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.to(glyph, { y: -3, rotation: -8, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
    return () => {
      tween.kill();
    };
  }, []);

  const take = () => {
    const glyph = glyphRef.current;
    const ring = ringRef.current;
    if (!glyph || !ring) return;
    if (Number(gsap.getProperty(glyph, "opacity")) < 0.5) return; // pointer is away flying to the power button

    gsap.killTweensOf(glyph);
    gsap
      .timeline({
        // the pointer stays on the badge (the visitor may scroll back up): settle and keep bobbing
        onComplete: () => {
          gsap.to(glyph, { y: -3, rotation: -8, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
        },
      })
      // pop
      .to(glyph, { scale: 1.4, y: 0, rotation: 0, duration: 0.16, ease: "power2.out" })
      // the real mouse cursor becomes the pointer at the same instant, right under the mouse
      .call(applyBrandCursor, undefined, 0.1)
      .fromTo(ring, { autoAlpha: 0.9, scale: 0.3 }, { autoAlpha: 0, scale: 2.6, duration: 0.6, ease: "power2.out" }, 0.1)
      // settle back to normal size
      .to(glyph, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" }, 0.2);
  };

  return (
    <span
      ref={refs.home}
      className={`relative ml-2.5 inline-block h-7 w-7 select-none align-middle ${className}`}
    >
      <span
        ref={glyphRef}
        data-cursor-home
        aria-hidden="true"
        className="absolute inset-0 block drop-shadow-[0_2px_3px_rgba(255,154,0,0.5)]"
        style={{ transformOrigin: `${CURSOR_TIP.x * 100}% ${CURSOR_TIP.y * 100}%` }}
      >
        <BrandArrowGlyph className="h-full w-full" />
      </span>
      {/* click ripple, centred on the pointer tip */}
      <span
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none absolute -ml-4 -mt-4 h-8 w-8 rounded-full border-2 opacity-0"
        style={{
          left: `${CURSOR_TIP.x * 100}%`,
          top: `${CURSOR_TIP.y * 100}%`,
          borderColor: BRAND_ORANGE,
          opacity: 0,
          visibility: "hidden",
        }}
      />
      <button
        type="button"
        onClick={take}
        disabled={!canTake}
        aria-label="Use the Click Point pointer as your mouse cursor"
        title={canTake ? "Click to use this pointer as your cursor" : undefined}
        className="absolute -inset-1.5 z-10 block rounded-sm bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ff9a00]"
        style={{ cursor: canTake ? "pointer" : "default" }}
      />
    </span>
  );
}

const CURSOR_W = BRAND_CURSOR_SIZE.w;
const CURSOR_H = BRAND_CURSOR_SIZE.h; // same size as the real cursor

/**
 * Power-button anchor + press ripple (must sit inside the same `relative` wrapper as the device frame),
 * plus the flying pointer.
 */
export function PowerOnHand({ device, refs }: { device: DeviceType; refs: PowerRefs }) {
  const isPhone = device === "phone";
  // Anchor = centre of the physical power button
  const anchorStyle = isPhone ? { right: "1px", top: "192px" } : { right: "80px", top: "-2px" };

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <>
      <div className="absolute z-[60] h-0 w-0 pointer-events-none" style={anchorStyle} aria-hidden="true">
        <div ref={refs.anchor} className="absolute left-0 top-0 h-0 w-0" />
        {/* press ripple */}
        <div
          ref={refs.ripple}
          className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-violet-400/60 ring-2 ring-violet-300/80 opacity-0 invisible"
          style={{ opacity: 0, visibility: "hidden" }}
        />
      </div>

      {mounted &&
        createPortal(
          <div
            ref={refs.hand}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[80] h-0 w-0 opacity-0 invisible"
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {/* the pointer tip sits exactly on this 0x0 point */}
            <div
              className="absolute drop-shadow-[0_6px_10px_rgba(15,23,42,0.4)]"
              style={{ left: -CURSOR_TIP.x * CURSOR_W, top: -CURSOR_TIP.y * CURSOR_H }}
            >
              <BrandArrowGlyph style={{ width: CURSOR_W, height: CURSOR_H }} />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

/**
 * Black screen that "wakes up": glow + the brand logo. Placed inside the device screen, above the website.
 * The logo is the one managed in Admin Dashboard -> Navbar -> Logo (same source as the navbar).
 */
export function BootScreen({ refs }: { refs: PowerRefs }) {
  const { logoUrl, brandName } = useBrandLogo();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = !!logoUrl && failedUrl !== logoUrl;

  return (
    <div
      ref={refs.boot}
      className="absolute inset-0 z-20 flex items-center justify-center bg-[#ffffff] dark:bg-black opacity-0 invisible pointer-events-none"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <div className="absolute h-56 w-56 rounded-full bg-violet-500/10 dark:bg-violet-600/30 blur-3xl" />
      <div
        ref={refs.logo}
        className="relative flex w-[34%] min-w-[120px] max-w-[280px] items-center justify-center opacity-0"
        style={{ opacity: 0 }}
      >
        {showImage ? (
          // The logo PNG is shown as-is (no plate), exactly like the navbar.
          <div className="flex w-full items-center justify-center">
            <img
              src={logoUrl}
              alt={brandName}
              draggable={false}
              className="block h-auto w-full select-none object-contain"
              onError={() => setFailedUrl(logoUrl)}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-[0_0_40px_rgba(124,58,237,0.65)]">
              <Zap className="h-7 w-7 text-white" />
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-700 dark:text-white/80">{brandName}</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface PowerSequenceOptions {
  device: DeviceType;
  refs: PowerRefs;
  /** the layer holding the live website (revealed at the end) */
  browser: HTMLElement | null;
  /** called when the boot screen starts dissolving: begins loading the website so its loading state is visible inside the device */
  onStart: () => void;
}

// timing (seconds)
const FLY = 1.05; // badge -> power button
const PRESS = FLY + 0.1; // moment of the click
const RETURN_AT = PRESS + 0.35; // pointer starts gliding back to the badge
const RETURN = 1.0;

/**
 * Builds the power-on timeline.
 *   start() plays it once (safe to call on every scroll update)
 *   reset() puts everything back to "device off / hero image" so it can replay when the visitor scrolls back up
 *
 * The pointer's screen position is recomputed every frame from the live positions of the badge slot and the
 * power button, so it keeps landing exactly on the button even while the device is still moving/tilting.
 */
export function createPowerSequence(o: PowerSequenceOptions) {
  const { refs, browser, onStart } = o;
  const state = { p: 0, press: 1 };

  const homeGlyph = () => refs.home.current?.querySelector<HTMLElement>("[data-cursor-home]") ?? null;

  /** put the pointer on the curve at state.p */
  const place = () => {
    const hand = refs.hand.current;
    const anchor = refs.anchor.current;
    if (!hand || !anchor) return;

    const t = anchor.getBoundingClientRect();
    const tx = t.left;
    const ty = t.top;

    let sx: number;
    let sy: number;
    const home = refs.home.current?.getBoundingClientRect();
    if (home && home.width > 0) {
      sx = home.left + home.width * CURSOR_TIP.x;
      sy = home.top + home.height * CURSOR_TIP.y;
    } else {
      sx = tx - 260; // badge not laid out (hidden): fly in from the upper-left instead
      sy = ty - 170;
    }

    // quadratic bezier: rises up and over, then drops onto the button
    const cx = sx + (tx - sx) * 0.55;
    const cy = Math.min(sy, ty) - 90;
    const p = state.p;
    const q = 1 - p;
    gsap.set(hand, {
      x: q * q * sx + 2 * q * p * cx + p * p * tx,
      y: q * q * sy + 2 * q * p * cy + p * p * ty,
      rotation: -10 * Math.sin(p * Math.PI), // leans into the flight, perfectly upright on arrival
      scale: state.press,
    });
  };

  const resetProps = () => {
    const { hand, ripple, boot, logo } = {
      hand: refs.hand.current,
      ripple: refs.ripple.current,
      boot: refs.boot.current,
      logo: refs.logo.current,
    };
    state.p = 0;
    state.press = 1;
    if (hand) gsap.set(hand, { autoAlpha: 0 });
    const glyph = homeGlyph();
    if (glyph) gsap.set(glyph, { autoAlpha: 1 });
    if (ripple) gsap.set(ripple, { autoAlpha: 0, scale: 0.2 });
    if (boot) gsap.set(boot, { autoAlpha: 0 });
    if (logo) gsap.set(logo, { autoAlpha: 0, scale: 0.6 });
    if (browser) {
      gsap.set(browser, { autoAlpha: 0 });
      browser.style.pointerEvents = "none";
    }
  };
  resetProps();

  const tick = () => place();
  const stopTracking = () => gsap.ticker.remove(tick);

  /** swap the resting pointer for the flying one (same spot, so the hand-off is invisible) */
  const beginFlight = () => {
    state.p = 0;
    state.press = 1;
    place();
    if (refs.hand.current) gsap.set(refs.hand.current, { autoAlpha: 1 });
    const glyph = homeGlyph();
    if (glyph) gsap.set(glyph, { autoAlpha: 0 });
    stopTracking();
    gsap.ticker.add(tick);
  };

  /** pointer is back beside the badge: swap again */
  const endFlight = () => {
    stopTracking();
    if (refs.hand.current) gsap.set(refs.hand.current, { autoAlpha: 0 });
    const glyph = homeGlyph();
    if (glyph) gsap.set(glyph, { autoAlpha: 1 });
  };

  const tl = gsap.timeline({
    paused: true,
    onComplete: () => {
      if (browser) browser.style.pointerEvents = "auto";
    },
  });

  // elements are looked up lazily (the pointer lives in a portal that mounts after the first render)
  const el = (k: "ripple" | "boot" | "logo") => refs[k].current;

  tl
    // 1. pointer flies from the badge to the power button along a smooth arc
    .to(state, { p: 1, duration: FLY, ease: "power2.inOut" }, 0)
    // 2. click: pointer pushes in, ripple on the button
    .to(state, { press: 0.8, duration: 0.12, ease: "power1.in" }, PRESS)
    .to(el("ripple"), { autoAlpha: 0.9, scale: 1, duration: 0.1, ease: "power1.out" }, PRESS)
    .to(el("ripple"), { autoAlpha: 0, scale: 2.6, duration: 0.6, ease: "power2.out" }, PRESS + 0.1)
    // 3. screen wakes up: black, then the logo pops in
    .to(el("boot"), { autoAlpha: 1, duration: 0.15 }, PRESS + 0.08)
    .to(el("logo"), { autoAlpha: 1, scale: 1, duration: 0.55, ease: "back.out(1.6)" }, PRESS + 0.15)
    // 4. release, then the pointer glides back to the badge
    .fromTo(state, { press: 0.8 }, { press: 1, duration: 0.18, ease: "back.out(2.2)", immediateRender: false }, PRESS + 0.12)
    .fromTo(state, { p: 1 }, { p: 0, duration: RETURN, ease: "power2.inOut", immediateRender: false }, RETURN_AT)
    .call(endFlight, undefined, RETURN_AT + RETURN + 0.02)
    // 5. boot screen dissolves; the website starts loading and its loading state shows inside the device
    .call(onStart, undefined, PRESS + 1.05)
    .to(browser, { autoAlpha: 1, duration: 0.55, ease: "power1.inOut" }, PRESS + 1.1)
    .to(el("boot"), { autoAlpha: 0, duration: 0.55, ease: "power1.inOut" }, PRESS + 1.1)
    .to(el("logo"), { scale: 1.15, duration: 0.55, ease: "power1.inOut" }, PRESS + 1.1);

  let started = false;

  return {
    start() {
      if (started) return;
      started = true;
      beginFlight();
      tl.restart();
    },
    reset() {
      if (!started) return;
      started = false;
      tl.pause(0);
      stopTracking();
      resetProps();
    },
    kill() {
      stopTracking();
      tl.kill();
    },
  };
}