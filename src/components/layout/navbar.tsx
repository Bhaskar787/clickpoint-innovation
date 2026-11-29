"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ArrowRight,
  Zap,
  Building2,
  Milestone,
  Briefcase,
  FileText,
  Star,
  BookOpen,
  HelpCircle,
  Mail,
  ChevronDown,
  Compass,
  Layers,
  CheckCircle2,
  Bot,
  Code2,
  Palette,
  LineChart,
  Boxes,
  Cpu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SERVICES_DATA, INDUSTRIES_DATA } from "@/data/landing-data";
import {
  DEFAULT_NAVBAR_DATA,
  DEFAULT_NAVBAR_SERVICES_CONFIG,
  DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
  CompanyNavItem,
} from "@/data/default-navbar-data";
import { IndustryIcon, ServiceIcon } from "@/components/ui/industry-icon";
import { useScrollHeader } from "@/hooks/use-scroll-header";
import { useMobileMenu } from "@/hooks/use-mobile-menu";
import Link from "next/link";
import QuickEnquiryModal from "@/components/common/quick-enquiry-modal";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { useSiteData } from "@/components/common/theme-provider";

// Helper maps for tags and icons
const SERVICE_TAG_MAP: Record<string, string> = {
  "ai-eng": "AI & AGENTS",
  "web-dev": "WEB & MOBILE",
  "ui-ux": "DESIGN SYSTEM",
  growth: "GROWTH & SEO",
  "platform-mod": "CLOUD & DEVOPS",
  mlops: "MLOPS & DATA",
};

const INDUSTRY_TAG_MAP: Record<string, string> = {
  fintech: "FINANCE",
  healthcare: "HEALTHCARE",
  ecommerce: "COMMERCE",
  saas: "ENTERPRISE",
  logistics: "SUPPLY CHAIN",
  edtech: "EDUCATION",
};

const COMPANY_TAG_MAP: Record<string, string> = {
  about: "ABOUT US",
  careers: "WE'RE HIRING",
  "case-studies": "PORTFOLIO",
  testimonials: "REVIEWS",
  blog: "INSIGHTS",
  faqs: "SUPPORT",
  events: "EVENTS",
  journey: "JOURNEY",
  contact: "CONNECT",
};

// Helper map to assign icons to company dropdown items based on id
const COMPANY_ICON_MAP: Record<string, any> = {
  about: Building2,
  journey: Milestone,
  events: Milestone,
  careers: Briefcase,
  "case-studies": FileText,
  testimonials: Star,
  blog: BookOpen,
  faqs: HelpCircle,
  contact: Mail,
};

const NAVBAR_CACHE_KEY = "clickpoint_navbar_cache_v2";

function getCachedNavbarData() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(NAVBAR_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

interface NavbarProps {
  initialData?: any;
  transparentOnTop?: boolean;
}

export default function Navbar({ initialData, transparentOnTop }: NavbarProps = {}) {
  const { navbar: contextNavbar } = useSiteData();
  const effectiveInitial = initialData || contextNavbar;

  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const isAboutPage = pathname === "/about" || pathname?.startsWith("/about") || !!transparentOnTop;
  const scrolled = useScrollHeader(16);
  const { isOpen: mobileOpen, toggle: toggleMobile, close: closeMobile } = useMobileMenu();
  const [quickEnquiryOpen, setQuickEnquiryOpen] = useState(false);

  // Mobile Accordion Open States
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileIndustriesOpen, setMobileIndustriesOpen] = useState(false);
  const [mobileCompanyOpen, setMobileCompanyOpen] = useState(false);

  const [navData, setNavData] = useState<any>(() => effectiveInitial || getCachedNavbarData() || DEFAULT_NAVBAR_DATA);

  useEffect(() => {
    if (effectiveInitial) {
      setNavData(effectiveInitial);
      try {
        localStorage.setItem(NAVBAR_CACHE_KEY, JSON.stringify(effectiveInitial));
      } catch {}
    }
  }, [effectiveInitial]);

  useEffect(() => {
    async function loadNavbarData() {
      try {
        const res = await fetch("/api/navbar");
        const json = await res.json();
        if (json.success && json.navbar) {
          setNavData(json.navbar);
          try {
            localStorage.setItem(NAVBAR_CACHE_KEY, JSON.stringify(json.navbar));
          } catch {}
        }
      } catch (err) {
        console.warn("Failed to load dynamic navbar data:", err);
      }
    }
    loadNavbarData();

    // Listen for real-time updates from Admin Dashboard across tabs
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel("clickpoint-navbar-sync");
      channel.onmessage = (event) => {
        if (event.data) {
          setNavData(event.data);
          try {
            localStorage.setItem(NAVBAR_CACHE_KEY, JSON.stringify(event.data));
          } catch {}
        }
      };
    } catch {}

    const handleCustomEvent = (e: any) => {
      if (e.detail) {
        setNavData(e.detail);
        try {
          localStorage.setItem(NAVBAR_CACHE_KEY, JSON.stringify(e.detail));
        } catch {}
      }
    };
    window.addEventListener("clickpoint-navbar-sync", handleCustomEvent);

    return () => {
      try {
        channel?.close();
      } catch {}
      window.removeEventListener("clickpoint-navbar-sync", handleCustomEvent);
    };
  }, []);

  const [activeMegaMenu, setActiveMegaMenu] = useState<"services" | "industries" | "company" | null>(null);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cancelClose = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handleHeaderEnter = () => {
    cancelClose();
    setIsHeaderHovered(true);
  };

  const handleHeaderLeave = () => {
    cancelClose();
    timeoutRef.current = setTimeout(() => {
      setIsHeaderHovered(false);
      setActiveMegaMenu(null);
    }, 220);
  };

  const openMenu = (menu: "services" | "industries" | "company") => {
    cancelClose();
    setIsHeaderHovered(true);
    setActiveMegaMenu(menu);
  };

  const closeMenuWithDelay = () => {
    handleHeaderLeave();
  };

  // Close mega menu on route change
  useEffect(() => {
    setActiveMegaMenu(null);
    setIsHeaderHovered(false);
  }, [pathname]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActiveMegaMenu(null);
        setIsHeaderHovered(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isMegaMenuOpen = activeMegaMenu !== null;
  const isSolid = scrolled || isMegaMenuOpen || isHeaderHovered;
  const isTransparentMode = isAboutPage && !isSolid && !mobileOpen;

  const logo = navData.logo || DEFAULT_NAVBAR_DATA.logo;
  const titles = navData.menuTitles || DEFAULT_NAVBAR_DATA.menuTitles;
  const companyLinks: CompanyNavItem[] = navData.companyLinks || DEFAULT_NAVBAR_DATA.companyLinks;
  const cta = navData.cta || DEFAULT_NAVBAR_DATA.cta;

  const journeyHref = navData.journeyLink || companyLinks.find((c) => c.id === "journey" || c.id === "events")?.href || "/events";
  const contactHref = navData.contactLink || companyLinks.find((c) => c.id === "contact")?.href || "/contact";

  // Dynamic Services Selection
  const allServicesList = navData.allServices && navData.allServices.length > 0 ? navData.allServices : SERVICES_DATA;
  const selectedServiceIds: string[] = navData.services?.selectedServiceIds || [];
  const displayedServices = useMemo(() => {
    if (selectedServiceIds.length > 0) {
      const filtered = allServicesList.filter((s: any) => selectedServiceIds.includes(s.id));
      if (filtered.length > 0) return filtered.slice(0, 6);
    }
    return allServicesList.slice(0, 6);
  }, [allServicesList, selectedServiceIds]);

  // Dynamic AI Sprint Featured Card
  const featuredCard = {
    ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
    ...(navData.services?.featuredCard || {}),
  };

  // Dynamic Portfolio / Industries Selection
  const allIndustriesList = navData.allIndustries && navData.allIndustries.length > 0 ? navData.allIndustries : INDUSTRIES_DATA;
  const selectedIndustryIds: string[] = navData.industries?.selectedIndustryIds || [];
  const displayedIndustries = useMemo(() => {
    if (selectedIndustryIds.length > 0) {
      const filtered = allIndustriesList.filter((ind: any) => selectedIndustryIds.includes(ind.id));
      if (filtered.length > 0) return filtered.slice(0, 6);
    }
    return allIndustriesList.slice(0, 6);
  }, [allIndustriesList, selectedIndustryIds]);

  const industriesSubheaderTitle = navData.industries?.subheaderTitle || "PROVEN INDUSTRY PORTFOLIO & SECTOR EXPERTISE";
  const industriesSubheaderLinkText = navData.industries?.subheaderLinkText || "View All Case Studies";
  const industriesSubheaderLinkHref = navData.industries?.subheaderLinkHref || "/case-studies";

  const handleCtaClick = () => {
    if (cta.openModalOnClick !== false) {
      setQuickEnquiryOpen(true);
    } else if (cta.buttonLink && cta.buttonLink.trim()) {
      const link = cta.buttonLink.trim();
      if (cta.openInNewTab) {
        window.open(link, "_blank", "noopener,noreferrer");
      } else if (link.startsWith("http://") || link.startsWith("https://")) {
        window.location.href = link;
      } else {
        window.location.href = link;
      }
    } else {
      setQuickEnquiryOpen(true);
    }
  };

  return (
    <>
      <header
        onMouseEnter={handleHeaderEnter}
        onMouseLeave={handleHeaderLeave}
        className={cn(
          "fixed inset-x-0 top-0 z-[100] w-full h-[72px] flex items-center transition-all duration-300 ease-in-out",
          isSolid
            ? "bg-white dark:bg-night"
            : "bg-transparent border-b-0 shadow-none",
          scrolled && !isMegaMenuOpen
            ? "border-b border-ink/[0.06] dark:border-white/[0.06]"
            : "border-b-0 shadow-none"
        )}
      >
        <div className="container mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 h-full">
          {/* Brand Logo - Preserves authentic brand colors at all times */}
          <Link href="/" prefetch={true} className="flex items-center gap-2 group">
            {logo.logoUrl ? (
              <img
                src={logo.logoUrl}
                alt={logo.brandName || "Click Point Innovations"}
                className="h-8 sm:h-9 w-auto group-hover:scale-105 transition-transform duration-200"
              />
            ) : (
              <span
                className={cn(
                  "font-sans text-lg sm:text-xl font-bold",
                  isTransparentMode ? "text-white" : "text-ink dark:text-white"
                )}
              >
                {logo.brandName || "Click Point Innovations"}
              </span>
            )}
          </Link>

          {/* Desktop Navigation Links (32px gap, 14px font-medium) */}
          <nav className="hidden lg:flex items-center gap-8 h-full" aria-label="Main Navigation">
            {/* 1. Services Dropdown Trigger */}
            <div
              className="relative h-full flex items-center"
              onMouseEnter={() => openMenu("services")}
              onMouseLeave={closeMenuWithDelay}
            >
              <button
                type="button"
                onClick={() => {
                  cancelClose();
                  setActiveMegaMenu((prev) => (prev === "services" ? null : "services"));
                }}
                className={cn(
                  "nav-link flex items-center gap-1.5 px-1 py-2 text-[12.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer",
                  isTransparentMode
                    ? "text-white/75 hover:text-white"
                    : activeMegaMenu === "services"
                    ? "nav-link-active text-ink dark:text-white"
                    : "text-ink/65 dark:text-white/70 hover:text-ink dark:hover:text-white"
                )}
              >
                <span>{titles.services || "Services"}</span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform duration-300",
                    isTransparentMode
                      ? "text-white/60"
                      : activeMegaMenu === "services"
                      ? "rotate-180 text-accent-600 dark:text-accent-400"
                      : "text-ink/40 dark:text-white/40"
                  )}
                />
              </button>
            </div>

            {/* 2. Portfolio / Industries Dropdown Trigger */}
            <div
              className="relative h-full flex items-center"
              onMouseEnter={() => openMenu("industries")}
              onMouseLeave={closeMenuWithDelay}
            >
              <button
                type="button"
                onClick={() => {
                  cancelClose();
                  setActiveMegaMenu((prev) => (prev === "industries" ? null : "industries"));
                }}
                className={cn(
                  "nav-link flex items-center gap-1.5 px-1 py-2 text-[12.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer",
                  isTransparentMode
                    ? "text-white/75 hover:text-white"
                    : activeMegaMenu === "industries"
                    ? "nav-link-active text-ink dark:text-white"
                    : "text-ink/65 dark:text-white/70 hover:text-ink dark:hover:text-white"
                )}
              >
                <span>{titles.industries || "Portfolio"}</span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform duration-300",
                    isTransparentMode
                      ? "text-white/60"
                      : activeMegaMenu === "industries"
                      ? "rotate-180 text-accent-600 dark:text-accent-400"
                      : "text-ink/40 dark:text-white/40"
                  )}
                />
              </button>
            </div>

            {/* 3. Company Dropdown Trigger */}
            <div
              className="relative h-full flex items-center"
              onMouseEnter={() => openMenu("company")}
              onMouseLeave={closeMenuWithDelay}
            >
              <button
                type="button"
                onClick={() => {
                  cancelClose();
                  setActiveMegaMenu((prev) => (prev === "company" ? null : "company"));
                }}
                className={cn(
                  "nav-link flex items-center gap-1.5 px-1 py-2 text-[12.5px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer",
                  isTransparentMode
                    ? "text-white/75 hover:text-white"
                    : activeMegaMenu === "company"
                    ? "nav-link-active text-ink dark:text-white"
                    : "text-ink/65 dark:text-white/70 hover:text-ink dark:hover:text-white"
                )}
              >
                <span>{titles.company || "Company"}</span>
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform duration-300",
                    isTransparentMode
                      ? "text-white/60"
                      : activeMegaMenu === "company"
                      ? "rotate-180 text-accent-600 dark:text-accent-400"
                      : "text-ink/40 dark:text-white/40"
                  )}
                />
              </button>
            </div>

            {/* 4. Standalone Events Link */}
            <div className="relative h-full flex items-center">
              <Link
                href={journeyHref}
                prefetch={true}
                onMouseEnter={() => {
                  cancelClose();
                  setActiveMegaMenu(null);
                  setIsHeaderHovered(true);
                }}
                className={cn(
                  "nav-link flex items-center px-1 py-2 text-[12.5px] font-medium uppercase tracking-[0.14em] transition-colors",
                  isTransparentMode
                    ? "text-white/75 hover:text-white"
                    : "text-ink/65 dark:text-white/70 hover:text-ink dark:hover:text-white"
                )}
              >
                {titles.journey || "Events"}
              </Link>
            </div>

            {/* 5. Standalone Contact Link */}
            <div className="relative h-full flex items-center">
              <Link
                href={contactHref}
                prefetch={true}
                onMouseEnter={() => {
                  cancelClose();
                  setActiveMegaMenu(null);
                  setIsHeaderHovered(true);
                }}
                className={cn(
                  "nav-link flex items-center px-1 py-2 text-[12.5px] font-medium uppercase tracking-[0.14em] transition-colors",
                  isTransparentMode
                    ? "text-white/75 hover:text-white"
                    : "text-ink/65 dark:text-white/70 hover:text-ink dark:hover:text-white"
                )}
              >
                {titles.contact || "Contact"}
              </Link>
            </div>
          </nav>

          {/* Theme Toggle & Action Button */}
          <div className="hidden lg:flex items-center gap-4">
            <ThemeToggle
              className={cn(
                "transition-all duration-300",
                isTransparentMode && "rounded-full !bg-white/10 hover:!bg-white/20 !border-white/30 !text-white [&_svg]:!text-white"
              )}
            />

            <button
              type="button"
              onClick={handleCtaClick}
              className={cn(
                "h-11 px-5 rounded-full text-[14px] font-medium transition-all duration-300 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2",
                isTransparentMode
                  ? "bg-white text-night hover:bg-accent-500"
                  : "bg-brand-600 hover:bg-brand-700 text-white"
              )}
            >
              {cta.buttonText || "Quick Enquiry"}
            </button>
          </div>

          {/* Mobile Toggle Button */}
          <button
            className={cn(
              "lg:hidden flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer",
              isTransparentMode
                ? "bg-white/10 text-white hover:bg-white/20 border border-white/25"
                : "bg-transparent text-ink dark:text-white hover:bg-ink/[0.04] dark:hover:bg-white/[0.06] border border-ink/15 dark:border-white/15"
            )}
            onClick={toggleMobile}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className={cn("h-5 w-5", isTransparentMode ? "text-white" : "text-ink dark:text-white")} />
            ) : (
              <Menu className={cn("h-5 w-5", isTransparentMode ? "text-white" : "text-ink dark:text-white")} />
            )}
          </button>
        </div>

        {/* Full-Width Solid Desktop Mega Menu Dropdown */}
        <AnimatePresence>
          {activeMegaMenu && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12, ease: "easeOut" }}
              className="hidden lg:block absolute top-full left-0 right-0 w-full bg-white dark:bg-night-900 border-y border-ink/[0.06] dark:border-white/[0.06] shadow-[0_40px_80px_-40px_rgba(5,7,15,0.35)] z-[95] before:absolute before:-top-3 before:left-0 before:right-0 before:h-3 before:content-['']"
              onMouseEnter={handleHeaderEnter}
              onMouseLeave={handleHeaderLeave}
            >
              <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-7">
                {/* 1. SERVICES MEGA MENU CONTENT */}
                {activeMegaMenu === "services" && (
                  <div>
                    {/* Header Sub-bar */}
                    <div className="flex items-center justify-between pb-4 mb-5 border-b border-ink/[0.06] dark:border-white/[0.08]">
                      <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink/45 dark:text-white/45"><span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
                        CORE ENGINEERING DISCIPLINES & AI CAPABILITIES
                      </span>
                      <Link
                        href="/services"
                        prefetch={true}
                        onClick={() => setActiveMegaMenu(null)}
                        className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink dark:text-white hover:text-brand-600 dark:hover:text-accent-400 transition-colors inline-flex items-center gap-2 group"
                      >
                        <span>View All Services & Solutions</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>

                    {/* Main Content Grid: 2 columns x 3 rows of services + Featured Right Card */}
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] xl:grid-cols-[1fr_360px] gap-5 items-stretch">
                      {/* Left: dynamically selected services arranged in 2 columns x 3 rows with compact height & gap */}
                      <div className="grid grid-cols-1 content-start sm:grid-cols-2 gap-x-5 gap-y-3">
                        {displayedServices.map((service: any) => {
                          const tag = service.badge || service.heroBadge || service.subtitle || SERVICE_TAG_MAP[service.id] || "DEVELOPMENT";

                          return (
                            <Link
                              key={service.id}
                              href={`/services/${service.id}`}
                              prefetch={true}
                              onClick={() => setActiveMegaMenu(null)}
                              className="group flex items-start gap-4 rounded-xl p-3 transition-colors duration-200 hover:bg-ink/[0.03] dark:hover:bg-white/[0.04]"
                            >
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/10 dark:border-white/10 text-brand-600 dark:text-accent-400 transition-all duration-300 group-hover:border-accent-500 group-hover:bg-accent-500 group-hover:text-night">
                                <ServiceIcon
                                  icon={service.icon}
                                  iconName={service.iconName}
                                  serviceId={service.id}
                                  className="h-4 w-4"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="block mb-1 max-w-full truncate text-[10px] font-medium uppercase tracking-[0.16em] text-ink/40 dark:text-white/40">
                                  {tag}
                                </span>
                                <h4 className="text-[15px] font-medium leading-snug tracking-tight text-ink dark:text-white truncate transition-colors group-hover:text-brand-600 dark:group-hover:text-accent-400">
                                  {service.title}
                                </h4>
                                <p className="mt-1 line-clamp-1 text-[12.5px] leading-relaxed text-ink/55 dark:text-white/50">
                                  {service.desc || service.description || service.subtitle}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>

                      {/* Right: Featured AI Acceleration Sprint Card (Original Dark Style) */}
                      <div className="surface-night grain rounded-2xl p-6 text-white border border-white/10 flex flex-col justify-between relative overflow-hidden">
                        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-600/20 blur-3xl" />
                        <div className="pointer-events-none absolute -left-10 -bottom-10 h-28 w-28 rounded-full bg-accent-500/15 blur-3xl" />

                        <div className="space-y-2 relative z-10">
                          <span className="bracket-label !px-3 !py-1.5 !text-[10px] text-accent-400">
                            {featuredCard.badge || "AI ACCELERATION SPRINT"}
                          </span>
                          <div>
                            <h3 className="mt-3 text-[19px] font-medium text-white tracking-tight leading-snug">
                              {featuredCard.title || "Enterprise AI Copilot & Autonomous Pods"}
                            </h3>
                            <p className="text-[13px] text-white/60 leading-relaxed mt-2">
                              {featuredCard.description || featuredCard.subtitle || "Dedicated senior engineering pods building production LLM apps, custom agents, and high-scale cloud platforms with 3x velocity."}
                            </p>
                          </div>

                          {(((featuredCard.highlights && featuredCard.highlights.length > 0) ? featuredCard.highlights : featuredCard.bullets) || []).length > 0 && (
                            <ul className="space-y-2 pt-2 text-[12.5px] text-white/80">
                              {(((featuredCard.highlights && featuredCard.highlights.length > 0) ? featuredCard.highlights : featuredCard.bullets) || []).map((b: string, i: number) => (
                                <li key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-400 shrink-0 mt-0.5" />
                                  <span className="leading-snug">{b}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 pt-4 mt-4 border-t border-white/10 relative z-10">
                          {featuredCard.primaryBtnAction === "link" ? (
                            <Link
                              href={featuredCard.primaryBtnLink || "/contact"}
                              onClick={() => setActiveMegaMenu(null)}
                              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[12px] font-medium text-night transition-colors hover:bg-accent-500 cursor-pointer whitespace-nowrap"
                            >
                              <span>{featuredCard.primaryBtnText || "Schedule Consultation"}</span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMegaMenu(null);
                                setQuickEnquiryOpen(true);
                              }}
                              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[12px] font-medium text-night transition-colors hover:bg-accent-500 cursor-pointer whitespace-nowrap"
                            >
                              <span>{featuredCard.primaryBtnText || "Schedule Consultation"}</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                          <Link
                            href={featuredCard.secondaryLinkHref || featuredCard.secondaryBtnLink || "/services"}
                            prefetch={true}
                            onClick={() => setActiveMegaMenu(null)}
                            className="text-[12px] font-medium text-white/70 hover:text-white transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <span>{featuredCard.secondaryLinkText || featuredCard.secondaryBtnText || "Explore All Services →"}</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. PORTFOLIO / INDUSTRIES MEGA MENU CONTENT (Dynamically Configurable) */}
                {activeMegaMenu === "industries" && (
                  <div>
                    {/* Header Sub-bar */}
                    <div className="flex items-center justify-between pb-4 mb-5 border-b border-ink/[0.06] dark:border-white/[0.08]">
                      <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink/45 dark:text-white/45"><span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
                        {industriesSubheaderTitle}
                      </span>
                      <Link
                        href={industriesSubheaderLinkHref}
                        prefetch={true}
                        onClick={() => setActiveMegaMenu(null)}
                        className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink dark:text-white hover:text-brand-600 dark:hover:text-accent-400 transition-colors inline-flex items-center gap-2 group"
                      >
                        <span>{industriesSubheaderLinkText}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>

                    {/* Main Content Grid: 3 columns x 2 rows (dynamically selected industries) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2">
                      {displayedIndustries.map((ind: any) => {
                        const tag = ind.badge || INDUSTRY_TAG_MAP[ind.id] || "PORTFOLIO";

                        return (
                          <Link
                            key={ind.id}
                            href={ind.href || `/portfolio/${ind.id}` || "#"}
                            prefetch={true}
                            onClick={() => setActiveMegaMenu(null)}
                            className="group flex items-start gap-4 rounded-xl p-3 transition-colors duration-200 hover:bg-ink/[0.03] dark:hover:bg-white/[0.04]"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/10 dark:border-white/10 text-brand-600 dark:text-accent-400 transition-all duration-300 group-hover:border-accent-500 group-hover:bg-accent-500 group-hover:text-night">
                              <IndustryIcon
                                icon={ind.icon}
                                iconName={ind.iconName}
                                industryId={ind.id}
                                className="h-4 w-4"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="block mb-1 max-w-full truncate text-[10px] font-medium uppercase tracking-[0.16em] text-ink/40 dark:text-white/40">
                                {tag}
                              </span>
                              <h4 className="text-[15px] font-medium leading-snug tracking-tight text-ink dark:text-white truncate transition-colors group-hover:text-brand-600 dark:group-hover:text-accent-400">
                                {ind.title}
                              </h4>
                              <p className="mt-1 line-clamp-1 text-[12.5px] leading-relaxed text-ink/55 dark:text-white/50">
                                {ind.desc || ind.description || ind.subtitle}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. COMPANY MEGA MENU CONTENT (2 Rows, Full Width, Compact) */}
                {activeMegaMenu === "company" && (
                  <div>
                    {/* Header Sub-bar */}
                    <div className="flex items-center justify-between pb-4 mb-5 border-b border-ink/[0.06] dark:border-white/[0.08]">
                      <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-ink/45 dark:text-white/45"><span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
                        CLICKPOINT INNOVATIONS ECOSYSTEM & HUBS
                      </span>
                      <Link
                        href="/about"
                        prefetch={true}
                        onClick={() => setActiveMegaMenu(null)}
                        className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink dark:text-white hover:text-brand-600 dark:hover:text-accent-400 transition-colors inline-flex items-center gap-2 group"
                      >
                        <span>Read Our Full Story</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>

                    {/* Main Content Grid: 3 columns x 2 rows (6 items across full width) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2">
                      {companyLinks.slice(0, 6).map((item) => {
                        const Icon = COMPANY_ICON_MAP[item.id] || Building2;
                        const tag = COMPANY_TAG_MAP[item.id] || "COMPANY";

                        return (
                          <Link
                            key={item.id}
                            href={item.href || "#"}
                            prefetch={true}
                            onClick={() => setActiveMegaMenu(null)}
                            className="group flex items-start gap-4 rounded-xl p-3 transition-colors duration-200 hover:bg-ink/[0.03] dark:hover:bg-white/[0.04]"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/10 dark:border-white/10 text-brand-600 dark:text-accent-400 transition-all duration-300 group-hover:border-accent-500 group-hover:bg-accent-500 group-hover:text-night">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="inline-block text-[10px] font-medium uppercase tracking-[0.16em] text-ink/40 dark:text-white/40">
                                  {tag}
                                </span>
                                {item.badge && (
                                  <span className="rounded-full bg-accent-500/15 px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-accent-700 dark:text-accent-400">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              <h4 className="text-[15px] font-medium leading-snug tracking-tight text-ink dark:text-white truncate transition-colors group-hover:text-brand-600 dark:group-hover:text-accent-400">
                                {item.title}
                              </h4>
                              <p className="mt-1 line-clamp-1 text-[12.5px] leading-relaxed text-ink/55 dark:text-white/50">
                                {item.desc || "Learn more about Clickpoint Innovation"}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Click-away backdrop to close Desktop Mega Menu without any dark flashing veil */}
      {activeMegaMenu && (
        <div
          className="hidden lg:block fixed inset-0 top-0 z-[90] bg-transparent"
          onClick={() => setActiveMegaMenu(null)}
        />
      )}

      {/* IMPROVED RESPONSIVE MOBILE SIDEBAR DRAWER */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Dark Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobile}
              className="fixed inset-0 z-[150] bg-slate-950/60 dark:bg-black/80 backdrop-blur-sm lg:hidden"
            />

            {/* Slide-out Panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 350 }}
              className="surface-night grain fixed inset-y-0 left-0 z-[160] w-[340px] max-w-[88vw] border-r border-white/10 shadow-2xl flex flex-col justify-between lg:hidden text-white"
            >
              {/* Scrollable Content Container */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
                {/* Mobile Drawer Header */}
                <div className="flex items-center justify-between pb-5 border-b border-white/10">
                  <Link href="/" onClick={closeMobile} className="flex items-center gap-2">
                    {logo.logoUrl ? (
                      <img src={logo.logoUrl} alt={logo.brandName} className="h-7 w-auto" />
                    ) : (
                      <span className="font-poppins text-base font-bold text-slate-900 dark:text-white">
                        {logo.brandName || "Click Point"}
                      </span>
                    )}
                  </Link>

                  <div className="flex items-center gap-1.5">
                    <ThemeToggle size="sm" className="h-9 w-9 !bg-white/10 !border-white/20 !text-white [&_svg]:!text-white" />
                    <button
                      onClick={closeMobile}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:bg-white hover:text-night"
                      aria-label="Close menu"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Mobile Navigation Accordion List */}
                <nav className="text-[15px] font-medium">
                  {/* 1. Services Accordion */}
                  <div className="border-b border-white/[0.08]">
                    <button
                      onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                      className={cn(
                        "w-full flex items-center justify-between py-4 transition-colors cursor-pointer text-white",
                        mobileServicesOpen ? "text-accent-400" : "hover:text-accent-400"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Layers className="h-4 w-4 text-white/40" />
                        <span>{titles.services || "Services"}</span>
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-300 text-white/40",
                          mobileServicesOpen && "rotate-180 text-accent-400"
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {mobileServicesOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-4 pl-[26px]">
                            {displayedServices.map((s: any) => (
                              <Link
                                key={s.id}
                                href={`/services/${s.id}`}
                                prefetch={true}
                                onClick={closeMobile}
                                className="block truncate py-2 text-[14px] font-normal text-white/60 transition-colors hover:text-white"
                              >
                                {s.title}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 2. Industries Accordion */}
                  <div className="border-b border-white/[0.08]">
                    <button
                      onClick={() => setMobileIndustriesOpen(!mobileIndustriesOpen)}
                      className={cn(
                        "w-full flex items-center justify-between py-4 transition-colors cursor-pointer text-white",
                        mobileIndustriesOpen ? "text-accent-400" : "hover:text-accent-400"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Compass className="h-4 w-4 text-white/40" />
                        <span>{titles.industries || "Portfolio"}</span>
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-300 text-white/40",
                          mobileIndustriesOpen && "rotate-180 text-accent-400"
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {mobileIndustriesOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-4 pl-[26px]">
                            {displayedIndustries.map((ind: any) => (
                              <Link
                                key={ind.id}
                                href={ind.href || `/portfolio/${ind.id}` || "#"}
                                prefetch={true}
                                onClick={closeMobile}
                                className="block truncate py-2 text-[14px] font-normal text-white/60 transition-colors hover:text-white"
                              >
                                {ind.title}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 3. Company Accordion */}
                  <div className="border-b border-white/[0.08]">
                    <button
                      onClick={() => setMobileCompanyOpen(!mobileCompanyOpen)}
                      className={cn(
                        "w-full flex items-center justify-between py-4 transition-colors cursor-pointer text-white",
                        mobileCompanyOpen ? "text-accent-400" : "hover:text-accent-400"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Building2 className="h-4 w-4 text-white/40" />
                        <span>{titles.company || "Company"}</span>
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-300 text-white/40",
                          mobileCompanyOpen && "rotate-180 text-accent-400"
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {mobileCompanyOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="pb-4 pl-[26px]">
                            {companyLinks.map((item) => {
                              const Icon = COMPANY_ICON_MAP[item.id] || Building2;
                              return (
                                <Link
                                  key={item.id}
                                  href={item.href || "#"}
                                  prefetch={true}
                                  onClick={closeMobile}
                                  className="flex items-center justify-between py-2 text-[14px] font-normal text-white/60 transition-colors hover:text-white"
                                >
                                  <span className="flex items-center gap-2 truncate">
                                    <Icon className="h-3.5 w-3.5 shrink-0 text-white/35" />
                                    <span className="truncate">{item.title}</span>
                                  </span>
                                  {item.badge && (
                                    <span className="rounded-full bg-accent-500/15 px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-accent-400">
                                      {item.badge}
                                    </span>
                                  )}
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  

                  {/* 4. Standalone Events Link */}
                  <Link
                    href={journeyHref}
                    prefetch={true}
                    onClick={closeMobile}
                    className="flex items-center gap-2.5 border-b border-white/[0.08] py-4 text-white transition-colors hover:text-accent-400"
                  >
                    <Milestone className="h-4 w-4 text-white/40" />
                    <span>{titles.journey || "Events"}</span>
                  </Link>

                  {/* 5. Standalone Contact Link */}
                  <Link
                    href={contactHref}
                    prefetch={true}
                    onClick={closeMobile}
                    className="flex items-center gap-2.5 border-b border-white/[0.08] py-4 text-white transition-colors hover:text-accent-400"
                  >
                    <Mail className="h-4 w-4 text-white/40" />
                    <span>{titles.contact || "Contact"}</span>
                  </Link>
                </nav>
              </div>

              {/* Mobile Drawer Footer */}
              <div className="p-5 border-t border-white/10 space-y-4">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/50">
                  <Zap className="h-3.5 w-3.5 text-accent-400 shrink-0" />
                  <span className="truncate">Ready to scale your next project?</span>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full justify-center !h-12 !bg-white !text-night hover:!bg-accent-500 text-[14px] font-medium cursor-pointer"
                  onClick={() => {
                    closeMobile();
                    handleCtaClick();
                  }}
                >
                  {cta.buttonText || "Quick Enquiry"}
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <QuickEnquiryModal isOpen={quickEnquiryOpen} onClose={() => setQuickEnquiryOpen(false)} />
    </>
  );
}