import Link from "next/link";
import type { ReactNode } from "react";

export interface Crumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  /** Breadcrumb trail; the last item is the current page. "Home" is prepended automatically. */
  breadcrumb?: Crumb[];
  /** Small bracketed label above the title (CMS `hero.badge`). */
  badge?: ReactNode;
  /** Main title. Pass the CMS title; `highlight` (if given) is appended in logo amber. */
  title: ReactNode;
  highlight?: ReactNode;
  subtitle?: ReactNode;
  /** Extra content under the subtitle: stats strip, search box, actions… */
  children?: ReactNode;
  align?: "left" | "center";
  /** Optional photo behind the header (darkened). */
  backgroundImage?: string;
  className?: string;
}

/**
 * Editorial page header used by every subpage: night surface, logo-blue/amber light,
 * corner-bracket label, oversized editorial title. Pair it with `<Navbar transparentOnTop />`.
 * Entrance motion is CSS (`hero-anim` waits for the welcome intro on a first visit).
 */
export function PageHeader({
  breadcrumb = [],
  badge,
  title,
  highlight,
  subtitle,
  children,
  align = "left",
  backgroundImage,
  className = "",
}: PageHeaderProps) {
  const centered = align === "center";
  const crumbs: Crumb[] = [{ label: "Home", href: "/" }, ...breadcrumb];

  return (
    <section
      className={`hero-anim surface-night grain relative isolate overflow-hidden pb-20 pt-36 sm:pb-24 lg:pb-28 lg:pt-44 ${className}`}
    >
      {/* Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {backgroundImage && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/80 to-night" />
          </>
        )}
        <div className="absolute -top-[30%] right-[-10%] h-[70vmin] w-[70vmin] animate-blob rounded-full bg-brand-600/30 blur-[130px]" />
        <div className="absolute bottom-[-30%] left-[20%] h-[45vmin] w-[45vmin] animate-blob rounded-full bg-accent-500/[0.12] blur-[120px] [animation-delay:-6s]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:80px_80px] [mask-image:radial-gradient(ellipse_70%_70%_at_70%_30%,#000_15%,transparent_100%)]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/brand/clickpoint-mark.webp"
          alt=""
          width={740}
          height={502}
          className="absolute -right-[6%] top-1/2 hidden w-[38vw] max-w-[560px] -translate-y-1/2 rotate-[-8deg] opacity-[0.07] lg:block"
        />
      </div>

      <div className={`container ${centered ? "text-center" : ""}`}>
        <nav aria-label="Breadcrumb" className="animate-fade-up [animation-delay:50ms]">
          <ol className={`flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white/45 sm:text-[12px] ${centered ? "justify-center" : ""}`}>
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1;
              return (
                <li key={`${c.label}-${i}`} className="flex items-center gap-2">
                  {c.href && !last ? (
                    <Link href={c.href} className="transition-colors hover:text-white">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current={last ? "page" : undefined} className={last ? "text-accent-400" : undefined}>
                      {c.label}
                    </span>
                  )}
                  {!last && <span aria-hidden="true" className="text-white/25">/</span>}
                </li>
              );
            })}
          </ol>
        </nav>

        {badge && (
          <div className="mt-10 animate-fade-up [animation-delay:120ms]">
            <span className="bracket-label text-white/80">{badge}</span>
          </div>
        )}

        <h1
          className={`mt-6 animate-fade-up font-display text-[clamp(2.4rem,6.2vw,5.75rem)] font-medium leading-[1.02] tracking-[-0.04em] text-white [animation-delay:200ms] ${
            centered ? "mx-auto max-w-5xl" : "max-w-5xl"
          }`}
        >
          {title}
          {highlight && (
            <>
              {" "}
              <span className="text-accent-500">{highlight}</span>
            </>
          )}
        </h1>

        {subtitle && (
          <p
            className={`mt-6 max-w-2xl animate-fade-up text-[16px] leading-relaxed text-white/65 [animation-delay:320ms] sm:text-[18px] ${
              centered ? "mx-auto" : ""
            }`}
          >
            {subtitle}
          </p>
        )}

        {children && <div className="mt-12 animate-fade-up [animation-delay:440ms]">{children}</div>}
      </div>
    </section>
  );
}

// Literal class names so Tailwind's scanner can see them
const STAT_COLS: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};

/** Stats strip for dark page headers: hairline rules, big numbers, small labels. */
export function PageHeaderStats({
  items,
  centered = false,
}: {
  items: { value: ReactNode; label: ReactNode; caption?: ReactNode }[];
  centered?: boolean;
}) {
  if (!items?.length) return null;
  return (
    <dl
      className={`grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/10 pt-8 ${STAT_COLS[Math.min(items.length, 4)]} ${
        centered ? "mx-auto max-w-4xl text-center" : "max-w-5xl"
      }`}
    >
      {items.map((s, i) => (
        <div key={i}>
          <dt className="sr-only">{s.label}</dt>
          <dd className="font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-none tracking-[-0.04em] text-white">
            {s.value}
          </dd>
          <dd className="mt-2 text-[13px] text-white/55">{s.label}</dd>
          {s.caption && <dd className="mt-0.5 text-[12px] text-white/35">{s.caption}</dd>}
        </div>
      ))}
    </dl>
  );
}
