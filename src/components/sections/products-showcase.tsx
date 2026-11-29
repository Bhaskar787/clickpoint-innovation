"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { CLICKPOINT_PRODUCTS, type ClickpointProduct } from "@/data/products-data";

import { MaskReveal } from "@/components/common/mask-reveal";
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const pad = (n: number) => String(n).padStart(2, "0");

function ProductPanel({ product, index, total }: { product: ClickpointProduct; index: number; total: number }) {
  return (
    <article
      aria-label={`${product.name} — product ${index + 1} of ${total}`}
      className="grid w-full shrink-0 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14"
    >
      {/* Copy column */}
      <div className="lg:col-span-5">
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white/55 sm:text-[12px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-white/80">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              {product.status === "Live" && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
              )}
              <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${product.status === "Live" ? "bg-emerald-400" : "bg-accent-500"}`} />
            </span>
            {product.status}
          </span>
          <span>{product.category}</span>
        </div>

        <h3 className="display-lg mt-6 text-white">{product.name}</h3>
        <p className="mt-5 font-display text-[20px] leading-snug tracking-tight text-white/85 sm:text-[22px]">
          {product.tagline}
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-white/60">{product.description}</p>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {product.highlights.map((h) => (
            <li key={h} className="flex gap-3 text-[14px] leading-snug text-white/75">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" aria-hidden="true" />
              {h}
            </li>
          ))}
        </ul>

        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Built with">
          {product.stack.map((t) => (
            <li key={t} className="rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 text-[12px] text-white/65">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a href={product.url} target="_blank" rel="noopener noreferrer" className="btn-pill btn-pill-light">
            Visit {product.displayUrl}
            <span className="btn-pill-icon">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>

      {/* Product stage — rendered in the product's own brand colours */}
      <div className="lg:col-span-7">
        <a
          href={product.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${product.name} in a new tab`}
          className="group relative block overflow-hidden rounded-2xl p-4 transition-transform duration-500 ease-out hover:-translate-y-1 sm:p-8 lg:p-10"
          style={{ backgroundColor: product.brand.surface }}
        >
          {/* Brand-colour orbs */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-90"
            style={{ backgroundColor: product.brand.primary }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-16 h-64 w-64 rounded-full opacity-[0.08]"
            style={{ backgroundColor: product.brand.primary }}
          />

          {/* Browser frame */}
          <div className="relative overflow-hidden rounded-xl bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/5">
            <div className="flex items-center gap-3 border-b border-black/5 bg-[#F4F4F5] px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              </span>
              <span className="mx-auto flex max-w-[60%] items-center gap-1.5 truncate rounded-full bg-white px-3 py-1 text-[11px] text-zinc-500 ring-1 ring-black/5">
                <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0" aria-hidden="true">
                  <path fill="currentColor" d="M8 1a3 3 0 0 0-3 3v2H4a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-1V4a3 3 0 0 0-3-3Zm-2 5V4a2 2 0 1 1 4 0v2H6Z" />
                </svg>
                {product.displayUrl}
              </span>
              <span className="w-[42px]" aria-hidden="true" />
            </div>
            <div className="product-frame relative aspect-[16/10] overflow-hidden bg-zinc-100">
              {/* Taller wrapper drifts with scroll (GSAP) — parallax inside the browser frame */}
              <div className="product-shot absolute inset-x-0 -top-[6%] h-[112%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.screenshotUrl}
                alt={`${product.name} storefront homepage`}
                width={1440}
                height={900}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              </div>
            </div>
          </div>

          {/* Logo plate */}
          <div className="relative mt-4 flex items-center justify-between gap-4 sm:mt-6">
            <span className="flex items-center rounded-full bg-white px-4 py-2.5 shadow-sm ring-1 ring-black/5 sm:px-5 sm:py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.logoUrl} alt={`${product.name} logo`} width={758} height={192} loading="lazy" className="h-6 w-auto sm:h-7" />
            </span>
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-45"
              style={{ backgroundColor: product.brand.primary, color: product.brand.onPrimary }}
              aria-hidden="true"
            >
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
        </a>
      </div>
    </article>
  );
}

interface ProductsShowcaseProps {
  products?: ClickpointProduct[];
}

/**
 * "Our Products" — Ecosystem-style showcase of Clickpoint's own products.
 * One product: a single featured panel. Several products (desktop, motion allowed): the section
 * pins and scrubs horizontally through them with a live [n / total] counter and progress rail.
 */
export default function ProductsShowcase({ products = CLICKPOINT_PRODUCTS }: ProductsShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const total = products.length;

  useIsomorphicLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Screenshot parallax inside each browser frame
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".product-shot").forEach((shot) => {
          gsap.fromTo(
            shot,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: { trigger: shot.parentElement, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      });

      if (total < 2) return;
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const track = trackRef.current;
        if (!track || !sectionRef.current) return;
        gsap.to(track, {
          xPercent: -100 * (total - 1),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${window.innerWidth * (total - 1)}`,
            pin: true,
            scrub: 0.8,
            snap: 1 / (total - 1),
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              setActive(Math.round(self.progress * (total - 1)));
              if (railRef.current) railRef.current.style.transform = `scaleX(${(self.progress * (total - 1) + 1) / total})`;
            },
          },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [total]);

  if (total === 0) return null;
  const isCarousel = total > 1;

  return (
    <section
      ref={sectionRef}
      id="products"
      aria-labelledby="products-heading"
      className="surface-night relative isolate overflow-hidden border-t border-white/[0.06] py-24 lg:py-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute left-[-10%] top-1/3 -z-10 h-[480px] w-[480px] rounded-full bg-accent-500/10 blur-[140px]" />

      <div className="container">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="eyebrow text-white/60">
              <span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
              Our products
            </p>
            <h2 id="products-heading" className="display-md mt-6 max-w-3xl text-white">
<MaskReveal>
              We don&apos;t just build for clients. <span className="text-accent-500">We ship our own.</span>
            </MaskReveal>
</h2>
          </motion.div>
          <p className="font-display text-[15px] tabular-nums tracking-wide text-white/50" aria-live="polite">
            [ {pad(active + 1)} / {pad(total)} ]
          </p>
        </div>

        <div className="mt-14 lg:mt-20">
          <div className={isCarousel ? "lg:overflow-visible" : undefined}>
            <div
              ref={trackRef}
              className={isCarousel ? "flex flex-col gap-24 lg:flex-row lg:gap-0" : undefined}
            >
              {products.map((p, i) => (
                <motion.div
                  key={p.id}
                  className={isCarousel ? "w-full shrink-0 lg:pr-16" : "w-full"}
                  // Carousel panels start off-screen horizontally, so they must not wait for in-view
                  initial={isCarousel ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <ProductPanel product={p} index={i} total={total} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 flex items-center gap-6 lg:mt-20">
          <div className="progress-rail">
            <span
              ref={railRef}
              className="origin-left"
              style={{ width: "100%", transform: `scaleX(${1 / total})` }}
            />
          </div>
          <span className="shrink-0 font-display text-[13px] tabular-nums text-white/50">
            [{active + 1}/{total}]
          </span>
        </div>
      </div>
    </section>
  );
}
