"use client";

import { useEffect, useState, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { DEFAULT_STATS_HEADER, DEFAULT_STATS_DATA } from "@/data/default-landing-data";

import { MaskReveal } from "@/components/common/mask-reveal";
function CounterNumber({ value, suffix }: { value: number; suffix: string }) {
  const reduceMotion = useReducedMotion();
  // Server and first client render both show the final number (hydration-safe, readable without JS).
  // After mount, if motion is allowed, reset to 0 and count up once the stat scrolls into view.
  const [displayValue, setDisplayValue] = useState(value);
  const [armed, setArmed] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (reduceMotion || isInView) return;
    setDisplayValue(0);
    setArmed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion]);

  useEffect(() => {
    if (!isInView) return;
    if (reduceMotion || !armed) {
      setDisplayValue(value);
      return;
    }

    const duration = 1600; // ms
    const startTime = performance.now();
    let frame = 0;

    const updateCount = (currentTime: number) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      // Ease-out expo: fast start, soft landing
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayValue(Math.floor(eased * value));
      if (progress < 1) frame = requestAnimationFrame(updateCount);
    };

    frame = requestAnimationFrame(updateCount);
    return () => cancelAnimationFrame(frame);
  }, [isInView, value, reduceMotion, armed]);

  return (
    <span ref={ref} className="font-display text-[clamp(2.75rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.04em] text-ink dark:text-white tabular-nums">
      {displayValue}
      <span className="text-brand-600 dark:text-accent-500">{suffix}</span>
    </span>
  );
}

interface StatsSectionProps {
  initialHeader?: any;
  initialStats?: any[];
}

/**
 * "Value we provide" — Editorial statement block. A large editorial statement on the left,
 * supporting copy on the right, then the CMS stats laid out on hairline rules.
 */
export default function StatsSection({ initialHeader, initialStats }: StatsSectionProps = {}) {
  const [statsHeader, setStatsHeader] = useState(initialHeader || DEFAULT_STATS_HEADER);
  const [statsItems, setStatsItems] = useState<
    { id?: string; value: number; suffix?: string; label: string }[]
  >(initialStats && initialStats.length > 0 ? initialStats : DEFAULT_STATS_DATA);

  useEffect(() => {
    if (!initialHeader || !initialStats || initialStats.length === 0) {
      async function loadDynamicStats() {
        try {
          const res = await fetch("/api/landing");
          const json = await res.json();
          if (json.success && json.data) {
            if (json.data.statsHeader && !initialHeader) {
              setStatsHeader({ ...DEFAULT_STATS_HEADER, ...json.data.statsHeader });
            }
            if (Array.isArray(json.data.stats) && json.data.stats.length > 0 && (!initialStats || initialStats.length === 0)) {
              setStatsItems(json.data.stats);
            }
          }
        } catch (err) {
          console.warn("Using default stats content:", err);
        }
      }

      loadDynamicStats();
    }
  }, [initialHeader, initialStats]);

  return (
    <section id="value" className="relative scroll-mt-20 py-24 lg:py-36">
      <div className="container">
        <p className="eyebrow text-ink/60 dark:text-white/60">
          <span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
          {statsHeader.badge}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <h2 className="display-md text-ink dark:text-white lg:col-span-7">
<MaskReveal>
            {statsHeader.title}{" "}
            <span className="text-brand-600 dark:text-accent-500">{statsHeader.titleHighlight}</span>
          </MaskReveal>
</h2>
          {statsHeader.subtitle && (
            <p className="text-[16px] leading-relaxed text-ink/65 dark:text-white/65 lg:col-span-4 lg:col-start-9 lg:self-end">
              {statsHeader.subtitle}
            </p>
          )}
        </div>

        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 lg:mt-24 lg:grid-cols-3 lg:gap-x-10">
          {statsItems.map((s, idx) => {
            const rawSuffix = s.suffix || "";
            const cleanSuffix = rawSuffix === "-" || rawSuffix === "–" || rawSuffix === "—" ? "+" : rawSuffix;

            return (
              <motion.div
                key={s.id || idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: (idx % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="relative pt-6"
              >
                {/* Hairline that draws in, echoing the progress rails */}
                <span className="absolute inset-x-0 top-0 h-px bg-ink/10 dark:bg-white/10" aria-hidden="true" />
                <motion.span
                  className="absolute left-0 top-0 h-px origin-left bg-brand-600 dark:bg-accent-500"
                  style={{ width: "100%" }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 1.2, delay: 0.2 + (idx % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  aria-hidden="true"
                />
                <CounterNumber value={Number(s.value) || 0} suffix={cleanSuffix} />
                <p className="mt-3 max-w-[16rem] text-[14px] leading-snug text-ink/65 dark:text-white/60">{s.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
