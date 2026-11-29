"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Zap,
  ArrowRight,
  CheckCircle2,
  Boxes,
} from "lucide-react";
import Navbar from "@/components/layout/navbar";
import { PageHeader } from "@/components/layout/page-header";
import Footer from "@/components/layout/footer";
import CTASection from "@/components/sections/cta-section";
import { Button } from "@/components/ui/button";
import { ServiceIcon } from "@/components/ui/industry-icon";

interface ServicesCatalogClientProps {
  initialContent: any;
}

export default function ServicesCatalogClient({ initialContent }: ServicesCatalogClientProps) {
  const [content, setContent] = useState(initialContent);

  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
    }
  }, [initialContent]);

  const heroWords: string[] = (content?.hero?.title || "").split(" ").filter(Boolean);
  const heroTitle = {
    lead: heroWords.slice(0, -2).join(" "),
    highlight: heroWords.slice(-2).join(" "),
  };

  return (
    <main className="relative overflow-x-hidden bg-background text-ink">
      <Navbar transparentOnTop />

      {/* Hero — shared page header */}
      <PageHeader
        breadcrumb={[{ label: "Services & Capabilities" }]}
        badge={content?.hero?.badge || "Services & Capabilities"}
        title={content?.hero?.title ? heroTitle.lead : "End-to-End Software &"}
        highlight={content?.hero?.title ? heroTitle.highlight : "AI Engineering"}
        subtitle={content?.hero?.subtitle}
      />

      {/* Services Grid Section */}
      <section className="py-16 lg:py-24 bg-cloud-100/50 dark:bg-[#070A14]/40 border-y border-violet-100 dark:border-slate-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              {content?.catalogSection?.tag || "Our Core Disciplines"}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {content?.catalogSection?.title ? (
                <>
                  {content.catalogSection.title.split(" ").slice(0, -2).join(" ")}{" "}
                  <span className="text-violet-600 dark:text-orange-500">
                    {content.catalogSection.title.split(" ").slice(-2).join(" ")}
                  </span>
                </>
              ) : (
                <>
                  End-to-End Capabilities Built for{" "}
                  <span className="text-violet-600 dark:text-orange-500">
                    Scale
                  </span>
                </>
              )}
            </h2>
          </div>

          {/* Dynamic Services Cards (3-Column Grid) */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {content?.services?.map((service: any) => (
              <div
                key={service.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 shadow-sm transition-all duration-200 hover:border-slate-300 dark:hover:border-white/[0.16] hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-xs border border-violet-200/80 dark:border-white/[0.08] bg-violet-50/80 dark:bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                      <ServiceIcon
                        icon={service.icon}
                        iconName={service.iconName}
                        serviceId={service.id}
                        className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400"
                      />
                      <span>{service.heroBadge || service.subtitle}</span>
                    </span>

                    <span className="font-mono text-xs font-semibold text-slate-400">
                      /{service.id}
                    </span>
                  </div>

                  {/* Optional Service Media Image */}
                  {service.imageUrl && service.imageUrl.trim() !== "" && (
                    <div className="relative mb-5 h-44 w-full overflow-hidden rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-slate-100 dark:bg-slate-900">
                      <img
                        src={service.imageUrl}
                        alt={service.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <h3 className="card-title text-ink dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
                    {service.title}
                  </h3>

                  <p className="mt-2.5 card-body text-ink/70 dark:text-slate-300 line-clamp-3 min-h-[4.2rem]">
                    {service.desc}
                  </p>

                  {/* Metrics Badges */}
                  {service.keyMetrics && service.keyMetrics.length > 0 && (
                    <div className="mt-5 grid grid-cols-3 gap-1.5 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                      {service.keyMetrics.map((met: any, idx: number) => (
                        <div key={idx} className="rounded-xs bg-slate-50 dark:bg-slate-900/60 p-2 text-center border border-slate-100 dark:border-white/[0.06]">
                          <p className="font-display text-sm font-bold text-violet-600 dark:text-violet-400">
                            {met.value}
                          </p>
                          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {met.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tech Stack Pills */}
                  {service.techStack && service.techStack.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                      <div className="flex flex-wrap gap-1.5">
                        {service.techStack.map((tech: string) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1 rounded-xs bg-slate-100 dark:bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]"
                          >
                            <CheckCircle2 className="h-3 w-3 text-violet-500 shrink-0" />
                            <span>{tech}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                  <Link href={`/services/${service.id}`}>
                    <Button size="sm" className="group/btn h-10 px-4 rounded-sm font-semibold text-xs shadow-xs cursor-pointer">
                      <span>{service.buttonText || "Explore Capabilities"}</span>
                      <ArrowRight className="ml-2 h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </Link>

                  <span className="text-[11px] font-mono font-medium text-slate-400">
                    ID: {service.id}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Engineering Agile Process Section */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-14 max-w-2xl space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              {content?.processSection?.tag || "Engineering Process & Pod Model"}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {content?.processSection?.title ? (
                <>
                  {content.processSection.title.split(" ").slice(0, -3).join(" ")}{" "}
                  <span className="text-violet-600 dark:text-orange-500">
                    {content.processSection.title.split(" ").slice(-3).join(" ")}
                  </span>
                </>
              ) : (
                <>
                  How Our Dedicated Pods Build &{" "}
                  <span className="text-violet-600 dark:text-orange-500">
                    Scale Software
                  </span>
                </>
              )}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-medium pt-1">
              {content?.processSection?.subtitle || "A disciplined, 4-phase agile engineering methodology engineered for sub-second performance, continuous deployment, and enterprise security."}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {content?.processSection?.steps?.map((step: any, idx: number) => (
              <div
                key={idx}
                className="group rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 shadow-sm transition-all duration-200 hover:border-slate-300 dark:hover:border-white/[0.16] hover:-translate-y-0.5"
              >
                <span className="font-mono text-2xl font-black text-violet-600 dark:text-violet-400">
                  {step.step}
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-ink dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink/70 dark:text-slate-300">
                  {step.desc}
                </p>
                {step.deliverable && (
                  <p className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[10px] font-bold text-violet-700 dark:text-violet-300">
                    Deliverable: {step.deliverable}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <CTASection />

      {/* Footer */}
      <Footer />
    </main>
  );
}