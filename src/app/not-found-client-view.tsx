"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Home,
  Compass,
  Search,
  Phone,
  FileQuestion,
  Zap,
  Mail,
  HelpCircle,
  Briefcase,
  LayoutGrid,
} from "lucide-react";
import Navbar from "@/components/layout/navbar";
import { PageHeader } from "@/components/layout/page-header";
import Footer from "@/components/layout/footer";
import { NotFoundPageContent } from "@/types";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  home: Home,
  compass: Compass,
  search: Search,
  phone: Phone,
  mail: Mail,
  "file-question": FileQuestion,
  sparkles: Zap,
  zap: Zap,
  "help-circle": HelpCircle,
  briefcase: Briefcase,
  grid: LayoutGrid,
};

const BUTTON_VARIANT_MAP: Record<string, "primary" | "outline" | "ghost"> = {
  primary: "primary",
  outline: "outline",
  ghost: "ghost",
};

interface NotFoundClientViewProps {
  content: NotFoundPageContent;
}

export default function NotFoundClientView({ content }: NotFoundClientViewProps) {
  const { hero, actions } = content;
  const errorCodeChars = (hero.errorCode || "404").split("");
  const highlightIndex = Math.floor(errorCodeChars.length / 2);
  const sortedActions = [...(actions || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  return (
    <main className="relative flex min-h-screen flex-col overflow-x-hidden bg-background text-ink">
      <Navbar transparentOnTop />

      {/* 404 Hero — full first screen on the shared night page header */}
      <PageHeader
        align="center"
        breadcrumb={[{ label: hero.errorCode || "404" }]}
        badge={hero.eyebrowBadge}
        className="flex min-h-[100svh] flex-1 items-center"
        title={
          <>
            <span
              aria-hidden="true"
              className="block text-[clamp(6.5rem,24vw,15rem)] font-semibold leading-[0.82] tracking-[-0.06em]"
            >
              {errorCodeChars.map((char, i) => (
                <span key={i} className={i === highlightIndex ? "text-accent-500" : undefined}>
                  {char}
                </span>
              ))}
            </span>
            <span className="sr-only">{hero.errorCode || "404"} </span>
            <span className="mt-8 block text-[clamp(1.75rem,4.2vw,3.5rem)] leading-[1.08] tracking-[-0.035em]">
              {hero.title}
            </span>
          </>
        }
        subtitle={hero.subtitle}
      >
        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {sortedActions.map((action) => {
            const IconComp = ICON_MAP[action.icon] || ArrowRight;
            const variant = BUTTON_VARIANT_MAP[action.style] || "outline";

            if (variant === "primary") {
              return (
                <Link key={action.id} href={action.href} className="btn-pill btn-pill-light group">
                  {action.label}
                  <span className="btn-pill-icon">
                    {/* counter-rotate so CMS icons (arrow-left, phone…) stay upright while the chip spins */}
                    <IconComp className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-45" />
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={action.id}
                href={action.href}
                className={`btn-pill btn-pill-ghost gap-2 ${variant === "ghost" ? "border-transparent" : ""}`}
              >
                <IconComp className="h-4 w-4" />
                {action.label}
              </Link>
            );
          })}
        </div>
      </PageHeader>

      <Footer />
    </main>
  );
}