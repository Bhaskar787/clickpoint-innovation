"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Code2,
} from "lucide-react";
import Navbar from "@/components/layout/navbar";
import { PageHeader, PageHeaderStats } from "@/components/layout/page-header";
import Footer from "@/components/layout/footer";
import CtaSection from "@/components/sections/cta-section";
import { SERVICES_DATA } from "@/data/landing-data";

interface ServiceDetailClientProps {
  initialService: any;
  serviceId: string;
}

export default function ServiceDetailClient({ initialService, serviceId }: ServiceDetailClientProps) {
  // Static fallback if initialService is not found
  const staticFallback = SERVICES_DATA.find((s) => s.id === serviceId) || {
    id: serviceId,
    title: "Custom Service Engineering",
    subtitle: "Enterprise Digital Solution & Cloud Pod",
    desc: "Transform enterprise workflows with custom software, sub-second execution speed, and resilient cloud architectures.",
    fullOverview:
      "Clickpoint Innovation specializes in building production-grade enterprise software solutions tailored for high concurrency, real-time data processing, and compounding business velocity.",
    heroBadge: "Custom Engineering Pod",
    imageUrl: "",
    keyMetrics: [
      { label: "Execution Latency", value: "< 250ms" },
      { label: "Accuracy Rate", value: "99.4%" },
      { label: "Efficiency Gain", value: "4.5x" },
    ],
    features: [
      { title: "Autonomous Execution Pods", desc: "Dedicated senior engineering teams integrated into your development lifecycle." },
      { title: "Sub-Second Latency Architecture", desc: "Edge caching, vector indexing, and high-concurrency API microservices." },
      { title: "SOC2 & Security Isolation", desc: "Strict data privacy guarantees, zero third-party training leakage, and audited code." },
    ],
    workflow: [
      { step: "01", title: "Discovery & Architecture", desc: "Analyzing requirements, defining database schemas, and assembling the pod." },
      { step: "02", title: "Rapid Prototyping MVP", desc: "2-4 week sprint cycles delivering functional code and automated test suites." },
      { step: "03", title: "Continuous CI/CD Integration", desc: "Daily code commits, automated peer reviews, and real-time staging deployments." },
      { step: "04", title: "Enterprise SLA & Managed Ops", desc: "99.99% uptime monitoring, auto-scaling infrastructure, and 24/7 maintenance SLA." },
    ],
    useCases: [
      "Enterprise Process Automation",
      "Custom Cloud Platform Migration",
      "High-Scale API Microservices",
      "Real-Time Data Analytics Engines",
    ],
    techStack: ["Next.js", "TypeScript", "Python", "Node.js", "Docker", "AWS"],
    ctaPrimaryText: "Request Service Audit",
    ctaPrimaryRoute: "/contact",
    ctaSecondaryText: "All Services",
    ctaSecondaryRoute: "/services",
    overviewTag: "Detailed Overview",
    overviewHeading: "How We Deliver Exceptional",
    capabilitiesTag: "Core Capabilities",
    capabilitiesHeading: "Engineered features for maximum impact",
    blueprintTag: "Execution Blueprint",
    blueprintHeading: "Our step-by-step delivery process",
    useCasesHeading: "Primary Focus Areas",
  };

  const baseService = initialService || staticFallback;
  const [service, setService] = useState<any>(baseService);

  useEffect(() => {
    if (initialService) {
      setService(initialService);
    }
  }, [initialService]);

  return (
    <main className="relative overflow-x-hidden bg-background text-ink">
      <Navbar transparentOnTop />

      {/* ========================================================================= */}
      {/* SEQUENCE STEP 1: HERO HEADER & KEY PERFORMANCE METRICS (shared page header) */}
      {/* ========================================================================= */}
      <PageHeader
        breadcrumb={[{ label: "Services", href: "/services" }, { label: service.title }]}
        badge={service.heroBadge || service.subtitle || "Custom Engineering Pod"}
        title={service.title}
        subtitle={service.desc}
      >
        {/* Dynamic Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Link href={service.ctaPrimaryRoute || "/contact"} className="btn-pill btn-pill-light">
            {service.ctaPrimaryText || "Request Service Audit"}
            <span className="btn-pill-icon">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
          <Link href={service.ctaSecondaryRoute || "/services"} className="btn-pill btn-pill-ghost">
            {service.ctaSecondaryText || "All Services"}
          </Link>
        </div>

        {/* Key Performance Metrics */}
        {service.keyMetrics && service.keyMetrics.length > 0 && (
          <div className="mt-14">
            <PageHeaderStats
              items={service.keyMetrics.map((met: any) => ({ value: met.value, label: met.label }))}
            />
          </div>
        )}
      </PageHeader>

      {/* ========================================================================= */}
      {/* SEQUENCE STEP 2: DETAILED OVERVIEW NARRATIVE & PRIMARY FOCUS AREAS */}
      {/* ========================================================================= */}
      <section className="py-16 lg:py-24 bg-cloud-100/60 dark:bg-[#070A14]/40 border-y border-violet-100 dark:border-slate-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              {/* Dynamic Overview Tag */}
              <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                {service.overviewTag || "Detailed Overview"}
              </p>

              {/* Dynamic Overview Heading */}
              <h2 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">
                {service.overviewHeading || "How We Deliver Exceptional"} {service.title}
              </h2>

              {/* Dynamic Full Overview Narrative */}
              <p className="mt-4 text-base leading-relaxed text-ink/75 dark:text-slate-300">
                {service.fullOverview || service.desc}
              </p>

              {/* Dynamic Primary Focus Areas / Use Cases List */}
              {service.useCases && service.useCases.length > 0 && (
                <div className="mt-8 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {service.useCasesHeading || "Primary Focus Areas"}
                  </p>
                  {service.useCases.map((uc: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-violet-600 shrink-0" />
                      <span className="text-sm font-semibold text-ink dark:text-white">{uc}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Clean Image / Card Holder (12px Radius, 1px Border, Shadow MD) */}
            <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
              {service.imageUrl && service.imageUrl.trim() !== "" ? (
                <div className="relative aspect-[16/10] w-full rounded-lg border border-slate-200/80 dark:border-white/[0.10] shadow-md overflow-hidden bg-slate-950 group">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="group relative overflow-hidden rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 sm:p-8 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-violet-100 dark:bg-white/[0.06] text-violet-600 dark:text-violet-300">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 card-title text-ink dark:text-white">
                    {service.title}
                  </h3>
                  <p className="mt-2 card-body text-ink/70 dark:text-slate-300">
                    {service.subtitle}
                  </p>
                  {service.techStack && service.techStack.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap gap-1.5">
                      {service.techStack.map((tech: string) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-1 rounded-xs bg-slate-100 dark:bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]"
                        >
                          <CheckCircle2 className="h-3 w-3 text-violet-600" />
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SEQUENCE STEP 3: CORE CAPABILITIES & FEATURE CARDS */}
      {/* ========================================================================= */}
      {service.features && service.features.length > 0 && (
        <section className="py-20 lg:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-14 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                {service.capabilitiesTag || "Core Capabilities"}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">
                {service.capabilitiesHeading || "Engineered features for maximum impact"}
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {service.features.map((feat: any, idx: number) => (
                <div
                  key={idx}
                  className="group rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 shadow-sm transition-all duration-200 hover:border-slate-300 dark:hover:border-white/[0.16] hover:-translate-y-0.5"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xs bg-violet-100 dark:bg-white/[0.06] text-violet-700 dark:text-violet-300 font-bold text-xs">
                    {idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`}
                  </span>
                  <h3 className="mt-4 card-title text-ink dark:text-white">{feat.title}</h3>
                  <p className="mt-2 card-body text-ink/70 dark:text-slate-300">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* SEQUENCE STEP 4: EXECUTION BLUEPRINT & 4-STEP AGILE DELIVERY WORKFLOW */}
      {/* ========================================================================= */}
      {service.workflow && service.workflow.length > 0 && (
        <section className="py-20 lg:py-28 bg-cloud-100/50 dark:bg-[#070A14]/40 border-t border-violet-100 dark:border-slate-800">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-14 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                {service.blueprintTag || "Execution Blueprint"}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">
                {service.blueprintHeading || "Our step-by-step delivery process"}
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {service.workflow.map((wf: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-md border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0E1426] p-6 shadow-sm transition-all duration-200 hover:border-slate-300 dark:hover:border-white/[0.16]"
                >
                  <span className="font-mono text-2xl font-black text-violet-600 dark:text-violet-400">
                    {wf.step}
                  </span>
                  <h3 className="mt-4 card-title text-ink dark:text-white">
                    {wf.title}
                  </h3>
                  <p className="mt-2 card-body text-ink/70 dark:text-slate-300">
                    {wf.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* SEQUENCE STEP 5: TECH STACK BADGES GRID */}
      {/* ========================================================================= */}
      {service.techStack && service.techStack.length > 0 && (
        <section className="py-16 bg-white dark:bg-[#0E1426] border-t border-slate-100 dark:border-slate-800">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-6">
              Technologies & Infrastructure Stack
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
              {service.techStack.map((tech: string, tIdx: number) => (
                <span
                  key={tIdx}
                  className="inline-flex items-center gap-1.5 rounded-xs border border-slate-200/80 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.06] px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-xs"
                >
                  <Code2 className="h-3.5 w-3.5 text-violet-500" />
                  <span>{tech}</span>
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <CtaSection />

      {/* Footer */}
      <Footer />
    </main>
  );
}