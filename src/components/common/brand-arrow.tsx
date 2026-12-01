"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ────────────────────────────────────────────────────────────────────────────
   Click Point brand arrow
   The navigation-style arrow from the Click Point logo (orange, white edge).

     <BrandArrowGlyph/>  the raw mouse-pointer SVG (tip = top-left corner, like a real cursor),
                         used by the power-button sequence in device-power-on.tsx.
     <ScrollArrow/>      small arrow placed at the start of a section title.
                         It glides in while the title scrolls into view, "clicks"
                         once it arrives, and then tilts with scroll speed.
   ──────────────────────────────────────────────────────────────────────────── */

export const BRAND_ORANGE = "#ff9a00";

/**
 * Click Point pointer: the tail-less arrowhead from the logo (straight sides, curved concave back), in brand orange
 * with a white edge so it reads on light and dark backgrounds. It is angled like a real mouse pointer (tip at the top-left,
 * left edge straight down, body leaning down-right); the tip sits at (4.33, 2) of a 24 x 24 box, so it can be
 * anchored exactly on a point.
 * No gradients/ids on purpose: many copies can live on one page safely.
 */
export const CURSOR_PATH = "M4.33 2 L19.68 14.91 C14.44 14.7 8.92 16.16 4.32 22 Z";
export const CURSOR_TIP = { x: 4.33 / 24, y: 2 / 24 }; // tip position as a fraction of the glyph box

export function BrandArrowGlyph({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" overflow="visible">
      <path d={CURSOR_PATH} fill={BRAND_ORANGE} stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/* ── Use the brand pointer as the visitor's REAL mouse cursor ─────────────────────────────── */

export const BRAND_CURSOR_CLASS = "cp-brand-cursor";
const BRAND_CURSOR_STYLE_ID = "cp-brand-cursor-style";
// CSS px. Kept at 32: Chrome refuses custom cursors larger than 32 x 32 whenever they would touch the edge of the
// page (near the bottom / right of the window) and silently falls back to the default arrow.
export const BRAND_CURSOR_SIZE = { w: 32, h: 32 };

/**
 * The cursor is drawn as a PNG bitmap (not an SVG data-URI). Chrome decodes SVG cursors asynchronously, so right after a
 * click (page changes under the mouse) it has nothing to draw and the cursor vanishes until the mouse moves.
 * A bitmap is ready instantly. Path2D draws the same arrow synchronously, so no image has to load first.
 */
function cursorUrl(scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = BRAND_CURSOR_SIZE.w * scale;
  canvas.height = BRAND_CURSOR_SIZE.h * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.scale(canvas.width / 24, canvas.height / 24);
  const path = new Path2D(CURSOR_PATH);
  ctx.lineJoin = "round";
  // soft dark halo so the pointer also reads on light backgrounds
  ctx.fillStyle = "rgba(15,23,42,0.28)";
  ctx.strokeStyle = "rgba(15,23,42,0.28)";
  ctx.lineWidth = 2.4;
  ctx.fill(path);
  ctx.stroke(path);
  // brand arrow with white edge
  ctx.fillStyle = BRAND_ORANGE;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.2;
  ctx.fill(path);
  ctx.stroke(path);
  return `url("${canvas.toDataURL("image/png")}")`;
}

export function isBrandCursorActive() {
  return typeof document !== "undefined" && document.documentElement.classList.contains(BRAND_CURSOR_CLASS);
}

/** Turns the visitor's real mouse cursor into the Click Point pointer (the site applies it permanently through <BrandCursorKeeper/>). */
export function applyBrandCursor() {
  if (typeof document === "undefined") return;

  if (!document.getElementById(BRAND_CURSOR_STYLE_ID)) {
    const x1 = cursorUrl(1);
    const x2 = cursorUrl(2);
    if (!x1 || !x2) return;
    const hot = `${Math.round(CURSOR_TIP.x * BRAND_CURSOR_SIZE.w)} ${Math.round(CURSOR_TIP.y * BRAND_CURSOR_SIZE.h)}`; // tip (top-left corner)
    const style = document.createElement("style");
    style.id = BRAND_CURSOR_STYLE_ID;
    style.textContent = `
html.${BRAND_CURSOR_CLASS},
html.${BRAND_CURSOR_CLASS} *:not(input):not(textarea):not(select):not([contenteditable="true"]) {
  cursor: ${x1} ${hot}, auto !important;
  cursor: -webkit-image-set(${x1} 1x, ${x2} 2x) ${hot}, auto !important;
  cursor: image-set(${x1} 1x, ${x2} 2x) ${hot}, auto !important;
}
html.${BRAND_CURSOR_CLASS} :is(input, textarea, [contenteditable="true"]) { cursor: text !important; }
`;
    document.head.appendChild(style);
  }
  document.documentElement.classList.add(BRAND_CURSOR_CLASS);
}

/**
 * Makes the Click Point pointer the mouse cursor of the public website, permanently (no click needed).
 * - mouse devices only (touch screens have no cursor)
 * - not in the admin dashboard, which keeps the normal system cursor
 * - re-added if anything removes the class from <html>
 * Mounted once in the root layout.
 */
export function BrandCursorKeeper() {
  const pathname = usePathname();
  const enabled = !pathname?.startsWith("/admin");

  useEffect(() => {
    const root = document.documentElement;
    const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (!enabled || !hasMouse) {
      root.classList.remove(BRAND_CURSOR_CLASS);
      return;
    }

    applyBrandCursor();
    const observer = new MutationObserver(() => {
      if (!root.classList.contains(BRAND_CURSOR_CLASS)) root.classList.add(BRAND_CURSOR_CLASS);
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [enabled]);

  return null;
}

interface ScrollArrowProps {
  /**
   * true  (default): glide in on scroll, click on arrival, then tilt with scroll speed.
   * false: arrow is always visible; only the scroll-speed tilt runs
   *        (use inside titles that are already animated/pinned by another timeline).
   */
  scrub?: boolean;
  className?: string;
}

export function ScrollArrow({ scrub = true, className = "" }: ScrollArrowProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const flyRef = useRef<HTMLSpanElement>(null); // glide-in + click
  const tiltRef = useRef<HTMLSpanElement>(null); // scroll-speed tilt
  const rippleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const fly = flyRef.current;
    const tilt = tiltRef.current;
    const ripple = rippleRef.current;
    if (!wrap || !fly || !tilt || !ripple) return;

    gsap.registerPlugin(ScrollTrigger);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      gsap.set(fly, { autoAlpha: 1 });
      return;
    }

    let settleTimer: ReturnType<typeof setTimeout> | undefined;

    const ctx = gsap.context(() => {
      /* 1. glide in, scrubbed to the scrollbar so it feels attached to the scroll */
      if (scrub) {
        gsap.set(fly, { autoAlpha: 0, x: -34, y: 22, rotate: -40, scale: 0.55 });

        gsap.to(fly, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          rotate: 0,
          scale: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: wrap,
            start: "top 94%",
            end: "top 62%",
            scrub: 0.8,
          },
        });

        /* 2. "click" once the arrow has arrived (replays when scrolling back up) */
        let clicked = false;
        const click = () => {
          if (clicked) return;
          clicked = true;
          gsap
            .timeline()
            .to(fly, { scale: 0.78, duration: 0.1, ease: "power1.in" })
            .to(fly, { scale: 1, duration: 0.45, ease: "elastic.out(1.2, 0.45)" });
          gsap.fromTo(
            ripple,
            { autoAlpha: 0.85, scale: 0.3 },
            { autoAlpha: 0, scale: 1.9, duration: 0.7, ease: "power2.out" }
          );
        };
        ScrollTrigger.create({
          trigger: wrap,
          start: "top 66%",
          onEnter: click,
          onLeaveBack: () => {
            clicked = false;
          },
        });
      } else {
        gsap.set(fly, { autoAlpha: 1 });
      }

      /* 3. while the page is moving the arrow leans into the scroll direction, then settles */
      const tiltTo = gsap.quickTo(tilt, "rotation", { duration: 0.5, ease: "power3.out" });
      ScrollTrigger.create({
        trigger: wrap,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const lean = gsap.utils.clamp(-22, 22, self.getVelocity() / -110);
          tiltTo(lean);
          clearTimeout(settleTimer);
          settleTimer = setTimeout(() => tiltTo(0), 140);
        },
        onLeave: () => tiltTo(0),
        onLeaveBack: () => tiltTo(0),
      });
    }, wrap);

    return () => {
      clearTimeout(settleTimer);
      ctx.revert();
    };
  }, [scrub]);

  return (
    <span
      ref={wrapRef}
      aria-hidden="true"
      className={`relative mr-[0.28em] inline-block h-[0.78em] w-[0.78em] select-none ${className}`}
      style={{ verticalAlign: "-0.04em" }}
    >
      {/* click ripple */}
      <span
        ref={rippleRef}
        className="pointer-events-none absolute -inset-[30%] rounded-full border-2 opacity-0"
        style={{ borderColor: BRAND_ORANGE, opacity: 0 }}
      />
      <span ref={flyRef} className="absolute inset-0 block will-change-transform" style={{ opacity: 0 }}>
        <span ref={tiltRef} className="absolute inset-0 block will-change-transform">
          <BrandArrowGlyph className="h-full w-full drop-shadow-[0_2px_4px_rgba(255,154,0,0.45)]" />
        </span>
      </span>
    </span>
  );
}