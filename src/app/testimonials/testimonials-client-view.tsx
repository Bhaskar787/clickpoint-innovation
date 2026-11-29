"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Quote, CheckCircle2, Filter, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/layout/navbar";
import { PageHeader, PageHeaderStats } from "@/components/layout/page-header";
import Footer from "@/components/layout/footer";
import CTASection from "@/components/sections/cta-section";
import FeedbackModal from "@/components/testimonials/feedback-modal";
import { TestimonialsPageContent, TestimonialItem } from "@/types";

function getInitials(name: string): string {
  if (!name.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

interface TestimonialsClientViewProps {
  initialContent: TestimonialsPageContent;
  initialTestimonials: TestimonialItem[];
}

export default function TestimonialsClientView({
  initialContent,
  initialTestimonials,
}: TestimonialsClientViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(initialTestimonials);
  const [selectedStarFilter, setSelectedStarFilter] = useState<number | "ALL">("ALL");

  const hero = initialContent?.hero || {
    badge: "Client Proof & Verified Reviews",
    title: "Trusted by Fast-Growing Startups & Enterprise Leaders Worldwide",
    subtitle:
      "Read real reviews, verified ROI impact metrics, and engineering experiences from founders, CTOs, and product leaders who build with Clickpoint Innovation.",
    reviewModalButtonText: "Give Review / Feedback",
  };

  // Same split as before: last word of the CMS title is highlighted, with the same fallback
  const heroTitle = hero.title
    ? {
        lead: hero.title.split(" ").slice(0, -1).join(" "),
        highlight: hero.title.split(" ").slice(-1).join(" "),
      }
    : { lead: "Trusted by Fast-Growing Startups & Leaders", highlight: "Worldwide" };

  const metrics = initialContent?.metrics || [
    { label: "Average Client Rating", value: "4.9 / 5.0" },
    { label: "Verified Reviews", value: "350+" },
    { label: "Client Retention Rate", value: "89%" },
  ];

  async function refreshTestimonials() {
    try {
      const res = await fetch("/api/testimonials");
      const json = await res.json();
      if (json.success && json.data.testimonials) {
        setTestimonials(json.data.testimonials);
      }
    } catch (err) {
      console.error("Failed to refresh testimonials:", err);
    }
  }

  const filteredTestimonials = testimonials.filter((t) => {
    if (selectedStarFilter === "ALL") return true;
    return t.rating === selectedStarFilter;
  });

  return (
    <main className="relative overflow-hidden bg-white dark:bg-[#080B16]">
      <Navbar transparentOnTop />

      {/* STEP 1: Hero — shared page header */}
      <PageHeader
        breadcrumb={[{ label: "Testimonials" }]}
        badge={hero.badge || "Client Proof & Verified Reviews"}
        title={heroTitle.lead}
        highlight={heroTitle.highlight}
        subtitle={hero.subtitle}
      >
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="btn-pill btn-pill-accent"
        >
          <span>{hero.reviewModalButtonText || "Give Review / Feedback"}</span>
          <span className="btn-pill-icon">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>

        {/* Performance Stats Bar */}
        {metrics.length > 0 && (
          <div className="mt-14">
            <PageHeaderStats
              items={metrics.map((m: any) => ({ value: m.value, label: m.label }))}
            />
          </div>
        )}
      </PageHeader>

      {/* STEP 2: Filter & Testimonials Grid */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Star Filter Tabs */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-12 pb-6 border-b border-violet-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Filter by Rating ({filteredTestimonials.length} Verified Reviews)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSelectedStarFilter("ALL")}
                className={`px-3 py-1 rounded-xs text-xs font-semibold transition-all cursor-pointer border ${
                  selectedStarFilter === "ALL"
                    ? "bg-violet-600 text-white border-violet-600 shadow-xs"
                    : "bg-white dark:bg-[#0E1426] text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.16]"
                }`}
              >
                All Ratings
              </button>

              {[5, 4, 3].map((star) => (
                <button
                  key={star}
                  onClick={() => setSelectedStarFilter(star)}
                  className={`flex items-center gap-1 px-3 py-1 rounded-xs text-xs font-semibold transition-all cursor-pointer border ${
                    selectedStarFilter === star
                      ? "bg-violet-600 text-white border-violet-600 shadow-xs"
                      : "bg-white dark:bg-[#0E1426] text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.16]"
                  }`}
                >
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{star} Stars</span>
                </button>
              ))}
            </div>
          </div>

          {/* Testimonials Cards */}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredTestimonials.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04, duration: 0.4, ease: "easeOut" }}
                className="h-full"
              >
                <div className="h-full group flex flex-col justify-between overflow-hidden rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 shadow-xs transition-all duration-200 hover:border-slate-300 dark:hover:border-white/[0.16] hover:shadow-md hover:-translate-y-0.5">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: item.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="rounded-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-semibold">
                      Verified Client
                    </span>
                  </div>

                  <Quote className="h-7 w-7 text-violet-200 dark:text-slate-700 mb-3" />

                  <p className="text-xs sm:text-sm leading-relaxed text-ink/80 dark:text-slate-300 font-medium italic">
                    "{item.content}"
                  </p>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                  <div className="relative shrink-0 h-10 w-10 rounded-full overflow-hidden bg-brand-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    {item.avatarUrl ? (
                      <Image src={item.avatarUrl} alt={item.clientName} fill className="object-cover" />
                    ) : (
                      <span>{getInitials(item.clientName)}</span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-display text-sm font-bold text-ink dark:text-white flex items-center gap-1">
                      {item.clientName}
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    </h4>
                    <p className="text-[11px] font-semibold text-violet-600 dark:text-violet-300">
                      {item.clientRole}, {item.company}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* Give Feedback Modal */}
      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refreshTestimonials}
      />

      <CTASection />
      <Footer />
    </main>
  );
}