"use client";

/**
 * Infinite capability ribbon between dark sections (kinetic type).
 * Words alternate solid / outlined, separated by the amber "point". Pauses on hover;
 * static under prefers-reduced-motion (globals.css).
 */
export default function MarqueeBand({ items }: { items: string[] }) {
  const words = items.filter(Boolean);
  if (words.length === 0) return null;
  // Two identical runs so translateX(-50%) loops seamlessly
  const run = (copy: number) => (
    <ul className="flex shrink-0 items-center" aria-hidden={copy === 1 ? "true" : undefined}>
      {words.map((w, i) => (
        <li key={`${copy}-${i}`} className="flex items-center">
          <span
            className={`whitespace-nowrap px-8 font-display text-[clamp(2.25rem,5vw,4.5rem)] font-medium uppercase leading-none tracking-[-0.03em] transition-colors duration-300 sm:px-12 ${
              i % 2 === 0
                ? "text-white hover:text-accent-500"
                : "text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.45)] hover:[-webkit-text-stroke:1px_#FF9B00]"
            }`}
          >
            {w}
          </span>
          <span className="h-3 w-3 shrink-0 rounded-full bg-accent-500 sm:h-4 sm:w-4" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="What we build" className="marquee-band surface-night relative overflow-hidden border-y border-white/[0.06] py-10 lg:py-14">
      <div className="marquee-track flex w-max">
        {run(0)}
        {run(1)}
      </div>
      {/* edge fades */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-night to-transparent sm:w-40" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-night to-transparent sm:w-40" />
    </section>
  );
}
