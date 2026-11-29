"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, CheckCircle2, MessageSquarePlus } from "lucide-react";
import FeedbackModal from "@/components/testimonials/feedback-modal";
import { TestimonialItem } from "@/types";

import { DEFAULT_LANDING_DATA, DEFAULT_TESTIMONIALS_HEADER } from "@/data/default-landing-data";

import { MaskReveal } from "@/components/common/mask-reveal";
function getInitials(name: string): string {
  if (!name.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

interface TestimonialsSectionProps {
  initialHeader?: any;
  initialTestimonials?: TestimonialItem[];
}

export default function TestimonialsSection({ initialHeader, initialTestimonials }: TestimonialsSectionProps = {}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(initialTestimonials || []);
  const [headerContent, setHeaderContent] = useState<any>(
    initialHeader || DEFAULT_LANDING_DATA.testimonialsHeader || DEFAULT_TESTIMONIALS_HEADER
  );
  const [metrics, setMetrics] = useState<any[]>([
    { label: "Average Client Rating", value: "4.9 / 5.0" },
    { label: "Verified Reviews", value: "350+" },
    { label: "Client Retention Rate", value: "89%" },
  ]);

  const loadDynamicTestimonials = useCallback(async () => {
    try {
      if (!initialHeader) {
        const landingRes = await fetch("/api/landing");
        const landingJson = await landingRes.json();
        if (landingJson.success && landingJson.data && landingJson.data.testimonialsHeader) {
          setHeaderContent({ ...DEFAULT_TESTIMONIALS_HEADER, ...landingJson.data.testimonialsHeader });
        }
      }

      if (!initialTestimonials || initialTestimonials.length === 0) {
        const res = await fetch("/api/testimonials");
        const json = await res.json();
        if (json.success && json.data) {
          if (json.data.metrics && json.data.metrics.length > 0) setMetrics(json.data.metrics);
          if (json.data.testimonials && json.data.testimonials.length > 0) {
            setTestimonials(json.data.testimonials);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load testimonials:", err);
    }
  }, [initialHeader, initialTestimonials]);

  useEffect(() => {
    if (!initialHeader || !initialTestimonials || initialTestimonials.length === 0) {
      loadDynamicTestimonials();
    }
  }, [initialHeader, initialTestimonials, loadDynamicTestimonials]);

  const displayItems = testimonials.slice(0, 3);

  return (
    <section id="testimonials" className="surface-night grain relative isolate overflow-hidden py-24 lg:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/4 -z-10 h-[520px] w-[520px] rounded-full bg-brand-600/20 blur-[140px]" />
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow text-white/60">
              <span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
              {headerContent.badge || "Client Proof & Verified Reviews"}
            </p>
            <h2 className="display-md mt-6 text-white">
<MaskReveal>
              {headerContent.title}{" "}
              {headerContent.titleHighlight && <span className="text-accent-500">{headerContent.titleHighlight}</span>}
            </MaskReveal>
</h2>
          </div>
          <div className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9">
            <p className="text-[16px] leading-relaxed text-white/65">
              {headerContent.subtitle || "See how our AI & software engineering pods drive measurable ROI for startups and enterprise platforms."}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setIsModalOpen(true)} className="btn-pill btn-pill-light">
                {headerContent.reviewModalButtonText || "Give Review / Feedback"}
                <span className="btn-pill-icon">
                  <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
              <Link href="/testimonials" className="btn-pill btn-pill-ghost">
                {headerContent.ctaButtonText || "All testimonials"}
              </Link>
            </div>
          </div>
        </div>

        {/* Trust metrics on hairline rules */}
        {metrics.length > 0 && (
          <dl className="mt-16 grid grid-cols-1 gap-8 border-t border-white/10 pt-8 sm:grid-cols-3 lg:mt-20">
            {metrics.map((m, idx) => (
              <div key={idx}>
                <dt className="sr-only">{m.label}</dt>
                <dd className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-none tracking-[-0.04em] text-white">{m.value}</dd>
                <dd className="mt-2 text-[13px] text-white/55">{m.label}</dd>
              </div>
            ))}
          </dl>
        )}

        {/* Quotes */}
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3 lg:mt-20">
          {displayItems.map((item, idx) => (
            <motion.figure
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: idx * 0.12, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="group flex h-full flex-col justify-between gap-10 bg-night p-7 transition-colors duration-500 hover:bg-night-800 lg:p-9"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span aria-hidden="true" className="font-display text-[72px] leading-[0.6] text-accent-500 transition-transform duration-500 group-hover:-translate-y-1">
                    &ldquo;
                  </span>
                  <span className="flex items-center gap-0.5" aria-label={`${item.rating || 5} out of 5 stars`}>
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-accent-500 text-accent-500" aria-hidden="true" />
                    ))}
                  </span>
                </div>
                <blockquote className="mt-6 text-[17px] leading-relaxed text-white/85 lg:text-[18px]">{item.content}</blockquote>
              </div>

              <figcaption className="flex items-center gap-3 border-t border-white/10 pt-6">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-[13px] font-medium text-white">
                  {item.avatarUrl ? (
                    <Image src={item.avatarUrl} alt={item.clientName} fill className="object-cover" />
                  ) : (
                    <span>{getInitials(item.clientName)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[15px] font-medium text-white">
                    {item.clientName}
                    <CheckCircle2 className="h-3.5 w-3.5 text-accent-400" aria-label="Verified client" />
                  </p>
                  <p className="truncate text-[13px] text-white/50">
                    {item.clientRole}, {item.company}
                  </p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>

      {/* Give Feedback Modal */}
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadDynamicTestimonials}
      />
    </section>
  );
}
