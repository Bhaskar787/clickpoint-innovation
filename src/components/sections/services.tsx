"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
} from "lucide-react";
import { DEFAULT_LANDING_DATA } from "@/data/default-landing-data";
import { SERVICES_DATA } from "@/data/landing-data";
import { ServiceIcon } from "@/components/ui/industry-icon";

import { MaskReveal } from "@/components/common/mask-reveal";
// Homepage shows a single row of three; the full catalogue lives on /services
const HOMEPAGE_SERVICES_PREVIEW_COUNT = 3;

// Cursor spotlight: feed the pointer position to the card as CSS vars
const trackSpotlight = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

interface ServicesProps {
  initialHeader?: any;
  initialServices?: any[];
}

export default function Services({ initialHeader, initialServices }: ServicesProps = {}) {
  const [servicesHeader, setServicesHeader] = useState(
    initialHeader || DEFAULT_LANDING_DATA.servicesHeader
  );
  const [services, setServices] = useState<any[]>(
    initialServices && initialServices.length > 0 ? initialServices : SERVICES_DATA
  );

  useEffect(() => {
    async function loadDynamicServicesHeader() {
      try {
        const res = await fetch("/api/landing");
        const json = await res.json();
        if (json.success && json.data && json.data.servicesHeader) {
          setServicesHeader({ ...DEFAULT_LANDING_DATA.servicesHeader, ...json.data.servicesHeader });
        }
      } catch (err) {
        console.warn("Using default services header content:", err);
      }
    }

    async function loadDynamicServicesCatalog() {
      try {
        const res = await fetch("/api/services");
        const json = await res.json();
        if (json.success && json.data && Array.isArray(json.data.services) && json.data.services.length > 0) {
          setServices(json.data.services);
        }
      } catch (err) {
        console.warn("Using default services catalog content:", err);
      }
    }

    if (!initialHeader) loadDynamicServicesHeader();
    if (!initialServices || initialServices.length === 0) loadDynamicServicesCatalog();
  }, [initialHeader, initialServices]);

  const displayItems = (
    Array.isArray(servicesHeader?.selectedServiceIds) && servicesHeader.selectedServiceIds.length > 0
      ? servicesHeader.selectedServiceIds
          .map((id: string) => services.find((s: any) => s.id === id))
          .filter(Boolean)
      : services
  ).slice(0, HOMEPAGE_SERVICES_PREVIEW_COUNT);

  return (
    <section id="services" className="surface-night relative isolate overflow-hidden py-24 lg:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-0 -z-10 h-[520px] w-[520px] rounded-full bg-brand-600/20 blur-[140px]" />
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow text-white/60">
              <span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
              {servicesHeader.badge}
            </p>
            <h2 className="display-md mt-6 text-white">
<MaskReveal>
              {servicesHeader.title}{" "}
              <span className="text-accent-500">{servicesHeader.titleHighlight}</span>
            </MaskReveal>
</h2>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9">
            {servicesHeader.subtitle && (
              <p className="text-[16px] leading-relaxed text-white/65">{servicesHeader.subtitle}</p>
            )}
            <Link href="/services" className="btn-pill btn-pill-ghost self-start">
              All services
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-20 lg:gap-5">
          {displayItems.map((s: any, idx: number) => {
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.8, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="h-full"
              >
                <Link
                  href={`/services/${s.id}`}
                  onPointerMove={trackSpotlight}
                  className="service-card group relative flex h-full min-h-[360px] flex-col justify-between gap-10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-7 transition-[border-color,transform,background-color] duration-500 hover:-translate-y-1.5 hover:border-white/25 hover:bg-white/[0.04] focus-visible:border-accent-500 focus-visible:outline-none lg:min-h-[420px] lg:p-9"
                >
                  {/* Light sweep along the top edge */}
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-transparent via-accent-500 to-transparent transition-transform duration-700 ease-out group-hover:scale-x-100" />
                  {/* Oversized index that rises on hover */}
                  <span aria-hidden="true" className="pointer-events-none absolute -bottom-6 right-4 select-none font-display text-[150px] font-semibold leading-none tracking-[-0.06em] text-transparent transition-all duration-700 ease-out [-webkit-text-stroke:1px_rgba(255,255,255,0.07)] group-hover:-translate-y-4 group-hover:[-webkit-text-stroke:1px_rgba(255,155,0,0.35)]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <div className="relative flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-accent-400 transition-all duration-500 group-hover:rotate-[360deg] group-hover:border-accent-500 group-hover:bg-accent-500 group-hover:text-night">
                      <ServiceIcon
                        icon={s.icon}
                        iconName={s.iconName}
                        serviceId={s.id}
                        fallbackIndex={idx}
                        className="h-5 w-5"
                      />
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/50 transition-all duration-500 group-hover:rotate-45 group-hover:border-white group-hover:bg-white group-hover:text-night">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="relative">
                    <p className="eyebrow mb-4 text-white/40">Service {String(idx + 1).padStart(2, "0")}</p>
                    <h3 className="font-display text-[24px] font-medium leading-tight tracking-tight text-white lg:text-[28px]">
                      {s.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-relaxed text-white/60 line-clamp-3 lg:text-[15px]">{s.desc}</p>
                    <span className="mt-7 inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/80 transition-colors group-hover:text-accent-400">
                      {s.buttonText || "Learn more"}
                      <span className="block h-px w-6 bg-current transition-all duration-500 group-hover:w-12" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
