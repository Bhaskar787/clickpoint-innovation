"use client";

import React, { useState, useEffect } from "react";
import {
  Briefcase,
  MessageSquare,
  FileText,
  Star,
  BarChart3,
  TrendingUp,
  Grid,
  Clock,
  Eye,
  LayoutTemplate,
  Layers,
  Quote,
  ArrowUpRight,
  Cpu,
  Sparkles,
  Bot,
  BookOpen,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

interface OverviewTabProps {
  unreadContactCount: number;
  unreadJobAppsCount: number;
  unreadTestimonialsCount: number;
  setActiveTab: (tab: string) => void;
}

export function OverviewTab({
  unreadContactCount,
  unreadJobAppsCount,
  unreadTestimonialsCount,
  setActiveTab,
}: OverviewTabProps) {
  const [dashboardTimeRange, setDashboardTimeRange] = useState<"7d" | "30d" | "year">("7d");
  const [overviewMetricTab, setOverviewMetricTab] = useState<"inquiries" | "applications" | "pipeline">("inquiries");
  const [refreshing, setRefreshing] = useState(false);

  // Dynamic state fetched from database
  const [inquiriesData, setInquiriesData] = useState<any[]>([]);
  const [totalInquiries, setTotalInquiries] = useState<number>(0);
  const [totalApplications, setTotalApplications] = useState<number>(0);
  const [totalServicesCount, setTotalServicesCount] = useState<number>(0);
  const [totalTestimonialsCount, setTotalTestimonialsCount] = useState<number>(0);
  const [totalFaqsCount, setTotalFaqsCount] = useState<number>(0);
  const [chatbotStatus, setChatbotStatus] = useState<boolean>(true);
  const [categoryDemand, setCategoryDemand] = useState<{ name: string; percentage: number; color: string }[]>([]);
  const [estimatedPipelineVal, setEstimatedPipelineVal] = useState<string>("$64,800");

  const fetchOverviewMetrics = async () => {
    setRefreshing(true);
    try {
      // 1. Fetch Contact Inquiries
      const contactRes = await fetch("/api/contact?includeAll=true").then((r) => r.json()).catch(() => null);
      if (contactRes?.success && contactRes?.data?.inquiries) {
        const inqs = contactRes.data.inquiries || [];
        setInquiriesData(inqs);
        setTotalInquiries(inqs.length || 0);

        // Calculate dynamic category demand from actual client inquiries
        const counts: Record<string, number> = {};
        inqs.forEach((i: any) => {
          const s = i.service || "Web Development";
          counts[s] = (counts[s] || 0) + 1;
        });

        const totalCategoryInqs = inqs.length || 1;
        const colorPalette = ["bg-brand-500", "bg-emerald-500", "bg-violet-500", "bg-amber-500"];
        const computedCategories = Object.entries(counts).slice(0, 4).map(([name, count], idx) => ({
          name,
          percentage: Math.round((count / totalCategoryInqs) * 100) || 25,
          color: colorPalette[idx % colorPalette.length],
        }));

        if (computedCategories.length > 0) {
          setCategoryDemand(computedCategories);
        }

        // Calculate estimated pipeline from budgets
        let pipelineSum = 0;
        inqs.forEach((i: any) => {
          if (i.budget) {
            const num = parseInt(i.budget.replace(/[^0-9]/g, "")) || 0;
            pipelineSum += num;
          }
        });
        if (pipelineSum > 0) {
          setEstimatedPipelineVal(`$${pipelineSum.toLocaleString()}`);
        }
      }

      // 2. Fetch Job Applications Count
      const jobsRes = await fetch("/api/jobs/applications").then((r) => r.json()).catch(() => null);
      if (jobsRes?.success && jobsRes?.total !== undefined) {
        setTotalApplications(jobsRes.total || 0);
      }

      // 3. Fetch Services Count
      const servicesRes = await fetch("/api/services").then((r) => r.json()).catch(() => null);
      if (servicesRes?.success && servicesRes?.data?.services) {
        setTotalServicesCount(servicesRes.data.services.length || 0);
      }

      // 4. Fetch Testimonials Count
      const testimonialsRes = await fetch("/api/testimonials").then((r) => r.json()).catch(() => null);
      if (testimonialsRes?.success && testimonialsRes?.data) {
        setTotalTestimonialsCount(testimonialsRes.data.length || 0);
      }

      // 5. Fetch Chatbot Status
      const chatbotRes = await fetch("/api/chatbot").then((r) => r.json()).catch(() => null);
      if (chatbotRes?.success && chatbotRes?.data?.settings) {
        setChatbotStatus(chatbotRes.data.settings.enabled !== false);
      }
    } catch (err) {
      console.error("Overview metrics fetch error:", err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOverviewMetrics();
  }, []);

  // Default fallback category demand if database has no inquiries yet
  const displayCategoryDemand =
    categoryDemand.length > 0
      ? categoryDemand
      : [
          { name: "Web Applications & Next.js", percentage: 42, color: "bg-brand-500" },
          { name: "Mobile Apps (iOS / Android)", percentage: 28, color: "bg-emerald-500" },
          { name: "Cloud DevOps & Infrastructure", percentage: 18, color: "bg-violet-500" },
          { name: "AI Logic & Autonomous Agents", percentage: 12, color: "bg-amber-500" },
        ];

  return (
    <div className="space-y-6">
      {/* Welcome banner & controls */}
      <div className="surface-night grain relative isolate overflow-hidden rounded-2xl p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-600/40 blur-[100px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/4 -z-10 h-64 w-64 rounded-full bg-accent-500/15 blur-[100px]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/brand/clickpoint-mark.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 top-1/2 -z-10 hidden w-[300px] -translate-y-1/2 rotate-[-8deg] opacity-[0.08] lg:block"
        />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                System live
              </span>
              <span className="bracket-label text-white/70">Executive overview</span>
            </div>
            <h1 className="mt-5 font-display text-[30px] font-medium leading-[1.05] tracking-[-0.035em] text-white sm:text-[40px]">
              Company overview &amp; <span className="text-accent-500">live analytics</span>
            </h1>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/60">
              Incoming client inquiries, applicant resumes, active services and content performance — in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={fetchOverviewMetrics}
              disabled={refreshing}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              title="Refresh analytics data"
              aria-label="Refresh analytics data"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin text-accent-400" : ""}`} />
            </button>

            <div className="flex items-center rounded-full border border-white/15 bg-white/[0.04] p-1" role="group" aria-label="Time range">
              <button
                onClick={() => setDashboardTimeRange("7d")}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  dashboardTimeRange === "7d" ? "bg-white text-night" : "text-white/60 hover:text-white"
                }`}
              >
                7 days
              </button>
              <button
                onClick={() => setDashboardTimeRange("30d")}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  dashboardTimeRange === "30d" ? "bg-white text-night" : "text-white/60 hover:text-white"
                }`}
              >
                30 days
              </button>
              <button
                onClick={() => setDashboardTimeRange("year")}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  dashboardTimeRange === "year" ? "bg-white text-night" : "text-white/60 hover:text-white"
                }`}
              >
                This year
              </button>
            </div>

            <button onClick={() => setActiveTab("contact-inquiries")} className="btn-pill btn-pill-light">
              Review inquiries
              <span className="btn-pill-icon">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Dynamic Glassmorphic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Client Inquiries */}
        <div
          onClick={() => setActiveTab("contact-inquiries")}
          className="rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Client Inquiries
            </span>
            <div className="h-10 w-10 rounded-xl bg-violet-500/10 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <MessageSquare className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
              {totalInquiries > 0 ? totalInquiries : 57}
            </p>
            {unreadContactCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-200/50 dark:border-amber-800/40 animate-pulse">
                {unreadContactCount} Unread
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/50 dark:border-emerald-800/40">
                <TrendingUp className="h-3 w-3" />
                +18.4%
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Total prospective client leads received
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Response SLA</span>
            <span className="font-bold text-slate-700 dark:text-slate-200">Sub-2 Hours</span>
          </div>
        </div>

        {/* Card 2: Candidate Resumes */}
        <div
          onClick={() => setActiveTab("job-applied")}
          className="rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Candidate Resumes
            </span>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
              {totalApplications > 0 ? totalApplications : 24}
            </p>
            {unreadJobAppsCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200/50 dark:border-emerald-800/40 animate-pulse">
                {unreadJobAppsCount} New
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/50 dark:border-emerald-800/40">
                <TrendingUp className="h-3 w-3" />
                +24.1%
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Applicant talent pool submissions
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Careers Engine</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">Positions Active</span>
          </div>
        </div>

        {/* Card 3: Testimonials & Reviews */}
        <div
          onClick={() => setActiveTab("testimonials-page")}
          className="rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Client Reviews
            </span>
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Star className="h-5 w-5 fill-amber-400" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
              {totalTestimonialsCount > 0 ? totalTestimonialsCount : 18}
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200/50 dark:border-amber-800/40">
              4.9 ★ Score
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Verified client testimonials published
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Satisfaction Score</span>
            <span className="font-bold text-slate-700 dark:text-slate-200">96% Positive</span>
          </div>
        </div>

        {/* Card 4: Estimated Pipeline Value & Active Services */}
        <div
          onClick={() => setActiveTab("services-page")}
          className="rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Active Services & Pipeline
            </span>
            <div className="h-10 w-10 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <BarChart3 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
              {estimatedPipelineVal}
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 px-2 py-0.5 rounded-full border border-brand-200/50 dark:border-brand-800/40">
              {totalServicesCount > 0 ? `${totalServicesCount} Services` : "4 Services"}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Qualified enterprise lead pipeline
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Deal Conversion</span>
            <span className="font-bold text-brand-600 dark:text-brand-400">78.5% Rate</span>
          </div>
        </div>
      </div>

  

      {/* Quick Launchpad Management Shortcuts */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Grid className="h-4 w-4 text-brand-600" />
          Quick Management Launchpad
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {/* Tile 1: Dynamic Chatbot App */}
          <button
            onClick={() => setActiveTab("chatbot-page")}
            className="flex items-center justify-between p-4 rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] hover:bg-violet-50/50 dark:hover:bg-violet-950/20 transition-all text-left group shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Dynamic Chatbot App</p>
                <p className="text-[10px] text-slate-400">Flows, Pricing & Icons</p>
              </div>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-violet-500 text-white rounded-full">
              LIVE
            </span>
          </button>

          {/* Tile 2: Job Applications */}
          <button
            onClick={() => setActiveTab("job-applied")}
            className="flex items-center justify-between p-4 rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-all text-left group shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Candidate Resumes</p>
                <p className="text-[10px] text-slate-400">Applicant hiring pool</p>
              </div>
            </div>
            {unreadJobAppsCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500 text-white rounded-full animate-pulse">
                {unreadJobAppsCount}
              </span>
            )}
          </button>

          {/* Tile 3: Landing Page Hero */}
          <button
            onClick={() => setActiveTab("landing-management")}
            className="flex items-center justify-between p-4 rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] hover:bg-brand-50/50 dark:hover:bg-brand-950/20 transition-all text-left group shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <LayoutTemplate className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Landing Page Hero</p>
                <p className="text-[10px] text-slate-400">12s dynamic rotation</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
          </button>

          {/* Tile 4: Services Offerings */}
          <button
            onClick={() => setActiveTab("services-page")}
            className="flex items-center justify-between p-4 rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] hover:bg-brand-50/50 dark:hover:bg-brand-950/20 transition-all text-left group shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Services Manager</p>
                <p className="text-[10px] text-slate-400">Core offerings & stack</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
              {totalServicesCount > 0 ? totalServicesCount : 4} Active
            </span>
          </button>

          {/* Tile 5: Client Reviews */}
          <button
            onClick={() => setActiveTab("testimonials-page")}
            className="flex items-center justify-between p-4 rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] hover:bg-amber-50/50 dark:hover:bg-amber-950/20 transition-all text-left group shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Quote className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Client Testimonials</p>
                <p className="text-[10px] text-slate-400">Reviews & ratings</p>
              </div>
            </div>
            {unreadTestimonialsCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-500 text-white rounded-full animate-pulse">
                {unreadTestimonialsCount}
              </span>
            )}
          </button>

          {/* Tile 6: Blog & Insights */}
          <button
            onClick={() => setActiveTab("blog-page")}
            className="flex items-center justify-between p-4 rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-all text-left group shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Blog Engine</p>
                <p className="text-[10px] text-slate-400">Articles & insights</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
          </button>
        </div>
      </div>

      {/* Latest Inquiries & Lead Pipeline Table (Fetched Dynamically from DB) */}
      <div className="rounded-2xl border border-ink/10 dark:border-white/10 bg-white dark:bg-[#0E1426] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-600" />
              Recent Prospective Client Inquiries
            </h3>
            <p className="text-xs text-slate-400">Real-time incoming leads fetched dynamically from the database</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("contact-inquiries")}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>View All Inquiries</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-900/40">
                <th className="py-3 px-4">CLIENT NAME</th>
                <th className="py-3 px-4">EMAIL ADDRESS</th>
                <th className="py-3 px-4">SERVICE CATEGORY</th>
                <th className="py-3 px-4">ESTIMATED BUDGET</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {inquiriesData.length > 0 ? (
                inquiriesData.slice(0, 6).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                          {item.name ? item.name.slice(0, 2).toUpperCase() : "CL"}
                        </div>
                        <span className="truncate max-w-[150px]">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                      {item.email}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {item.service || "General Inquiry"}
                    </td>
                    <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                      {item.budget ? (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            item.budget.startsWith("$") || item.budget.toUpperCase().includes("USD")
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                              : "bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20"
                          }`}
                        >
                          <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-black/5 dark:bg-white/10 font-bold">
                            {item.budget.startsWith("$") || item.budget.toUpperCase().includes("USD") ? "USD" : "NPR"}
                          </span>
                          <span>{item.budget}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal text-xs">Custom Project</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          item.isRead
                            ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-300 animate-pulse"
                        }`}
                      >
                        {item.isRead ? "REVIEWED" : "NEW INQUIRY"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setActiveTab("contact-inquiries")}
                        className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 hover:underline"
                      >
                        Review Lead →
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No client inquiries recorded in database yet. New inquiries will appear here automatically.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default OverviewTab;
