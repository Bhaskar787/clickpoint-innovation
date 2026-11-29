"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const SEEN_KEY = "clickpoint_welcome_seen";
const GREETING = "Welcome to Clickpoint";
// Matches the CSS timeline: letters in → hold → letters out (1.85s) → curtain lifts (2.15s + 0.9s)
const TOTAL_MS = 3100;
// Curtain starts lifting at 2.15s; let the hero begin a touch after so it plays as it's revealed
const RELEASE_AT_MS = 2250;
const DONE_EVENT = "clickpoint-intro-done";

// Module-scoped so the timeline runs exactly once per page load — independent of React
// re-mounts (Strict Mode double effects, fast route changes).
let timelineStarted = false;
function startIntroTimeline() {
  if (timelineStarted) return;
  timelineStarted = true;
  const html = document.documentElement;
  const release = () => html.removeAttribute("data-intro");
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    release();
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    html.classList.add("intro-seen");
    window.dispatchEvent(new Event(DONE_EVENT));
  };

  // The curtain is pure CSS and starts at first paint, which can be well before hydration.
  // Read its real clock so the hero is released exactly as the curtain starts to lift.
  const curtain = document.querySelector<HTMLElement>(".welcome-intro");
  const lift = curtain
    ?.getAnimations?.()
    .find((a) => (a as CSSAnimation).animationName === "welcome-lift");
  if (lift) {
    const elapsed = Number(lift.currentTime) || 0;
    window.setTimeout(release, Math.max(0, RELEASE_AT_MS - elapsed));
    lift.finished.then(finish, finish);
    window.setTimeout(finish, Math.max(0, TOTAL_MS - elapsed) + 200); // safety net
  } else {
    window.setTimeout(release, RELEASE_AT_MS);
    window.setTimeout(finish, TOTAL_MS);
  }
}

/**
 * Bracketed greeting: a bracket frame opens around "WELCOME TO CLICKPOINT", an amber rule
 * fills, then the curtain lifts with a logo-blue trailing sheet. Shown once per browser session.
 *
 * It is server-rendered so it covers the page from the very first paint. An inline script in
 * <head> adds `html.intro-seen` (hidden) or `data-intro="playing"` (the hero waits) before paint.
 */
export function WelcomeIntro() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const [done, setDone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (isAdmin) {
      // No greeting inside the CMS; make sure nothing stays paused waiting for it
      html.removeAttribute("data-intro");
      setDone(true);
      return;
    }
    if (html.classList.contains("intro-seen")) {
      setDone(true);
      return;
    }
    const onDone = () => setDone(true);
    window.addEventListener(DONE_EVENT, onDone);
    startIntroTimeline();
    return () => window.removeEventListener(DONE_EVENT, onDone);
  }, [isAdmin]);

  if (done || isAdmin) return null;

  let letterIndex = 0;
  return (
    <div className="welcome-intro surface-night" role="presentation" aria-hidden="true">
      <div className="welcome-frame">
        <span className="corner tl" />
        <span className="corner tr" />
        <span className="corner bl" />
        <span className="corner br" />
        <p className="whitespace-nowrap text-[12px] font-medium uppercase tracking-[0.32em] text-white sm:text-[14px]">
          {GREETING.split(" ").map((word, w) => (
            <span key={w} className="inline-block">
              {Array.from(word).map((ch) => {
                const i = letterIndex++;
                return (
                  <span
                    key={i}
                    className={`welcome-letter ${w === 2 ? "text-accent-500" : ""}`}
                    style={{ animationDelay: `${300 + i * 38}ms, 1850ms` }}
                  >
                    {ch}
                  </span>
                );
              })}
              {w < 2 && <span className="inline-block w-[0.6em]" />}
            </span>
          ))}
        </p>
        <span className="welcome-bar" />
      </div>
    </div>
  );
}

/** Inline, render-blocking snippet for <head>: decides before first paint whether to greet. */
export const WELCOME_INTRO_HEAD_SCRIPT = `
(function(){try{
  var h=document.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||sessionStorage.getItem('${SEEN_KEY}')==='1'){h.classList.add('intro-seen');}
  else{h.setAttribute('data-intro','playing');}
}catch(e){document.documentElement.classList.add('intro-seen');}})();
`;
