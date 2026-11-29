"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, ArrowUpRight, Phone } from "lucide-react";
import QuickEnquiryModal from "@/components/common/quick-enquiry-modal";
import { FaqItem } from "@/types";

import { DEFAULT_LANDING_DATA, DEFAULT_FAQ_HEADER } from "@/data/default-landing-data";

import { MaskReveal } from "@/components/common/mask-reveal";
const STACK_TOP = 80; // px top sticky offset right under navbar (navbar height ~64px-72px)
const STACK_OFFSET = 12; // px stacked card offset
const MAX_DEPTH = 5;

interface FaqSectionProps {
  initialHeader?: any;
  initialFaqs?: FaqItem[];
  faqs?: FaqItem[];
  phone?: string;
  phoneSubtext?: string;
}

export default function FaqSection({
  initialHeader,
  initialFaqs,
  faqs: propFaqs,
  phone = "+977-981846632",
  phoneSubtext = "Hours: Sun - Fri, 9:00 AM - 6:00 PM",
}: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [depths, setDepths] = useState<number[]>([]);
  const [quickEnquiryOpen, setQuickEnquiryOpen] = useState<boolean>(false);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastScrollY = useRef<number>(0);
  const lastUserOpenTime = useRef<number>(0);
  const openScrollY = useRef<number>(0);

  const [headerContent, setHeaderContent] = useState<any>(
    initialHeader || DEFAULT_LANDING_DATA.faqHeader || DEFAULT_FAQ_HEADER
  );
  const [faqsList, setFaqsList] = useState<FaqItem[]>(
    initialFaqs && initialFaqs.length > 0
      ? initialFaqs
      : propFaqs && propFaqs.length > 0
      ? propFaqs
      : []
  );

  useEffect(() => {
    async function loadDynamicFaqData() {
      try {
        if (!initialHeader) {
          const landingRes = await fetch("/api/landing");
          const landingJson = await landingRes.json();
          if (landingJson.success && landingJson.data && (landingJson.data.faqHeader || landingJson.data.faqsHeader)) {
            const h = landingJson.data.faqHeader || landingJson.data.faqsHeader;
            setHeaderContent({ ...DEFAULT_FAQ_HEADER, ...h });
          }
        }

        if ((!initialFaqs || initialFaqs.length === 0) && (!propFaqs || propFaqs.length === 0)) {
          const res = await fetch("/api/faqs");
          const json = await res.json();
          if (json.success && Array.isArray(json.data) && json.data.length > 0) {
            setFaqsList(json.data.slice(0, 6));
          }
        }
      } catch (err) {
        console.warn("Using fallback FAQs data:", err);
      }
    }

    if (!initialHeader || (!initialFaqs && !propFaqs)) {
      loadDynamicFaqData();
    }
  }, [initialHeader, initialFaqs, propFaqs]);

  // Calculate sticky stacking depth
  const measure = useCallback(() => {
    const nodes = cardRefs.current;
    const stuck: boolean[] = nodes.map((el, i) => {
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      return rect.top <= STACK_TOP + i * STACK_OFFSET + 2;
    });

    const next = nodes.map((_, i) => {
      if (!stuck[i]) return 0;
      let covering = 0;
      for (let j = i + 1; j < nodes.length; j++) {
        if (stuck[j]) covering++;
        else break;
      }
      return Math.min(covering, MAX_DEPTH);
    });

    setDepths((prev) => {
      if (prev.length === next.length && prev.every((v, i) => v === next[i])) return prev;
      return next;
    });
  }, []);

  // Auto-close open accordion dropdown when it touches the navbar top while scrolling
  const checkAutoClose = useCallback(() => {
    if (typeof window === "undefined") return;

    const currentScrollY = window.scrollY;
    const prevScrollY = lastScrollY.current;
    lastScrollY.current = currentScrollY;

    if (openIndex === null) return;

    const el = cardRefs.current[openIndex];
    if (!el) return;

    const isScrollingDown = currentScrollY > prevScrollY;

    // Prevent immediate close on click micro-jitter (within 350ms and < 15px scroll)
    const timeSinceOpen = Date.now() - lastUserOpenTime.current;
    const scrollDeltaSinceOpen = currentScrollY - openScrollY.current;
    if (timeSinceOpen < 350 && scrollDeltaSinceOpen < 15) {
      return;
    }

    const rect = el.getBoundingClientRect();
    const cardStickyTop = STACK_TOP + openIndex * STACK_OFFSET;

    const header = document.querySelector("header");
    const navbarBottom = header ? header.getBoundingClientRect().bottom : STACK_TOP;

    // Threshold where the opened card touches the navbar / reaches sticky top
    const touchesNavbar = rect.top <= Math.max(cardStickyTop + 4, navbarBottom + 12);

    if (touchesNavbar && (isScrollingDown || rect.top <= navbarBottom)) {
      setOpenIndex(null);
    }
  }, [openIndex]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        measure();
        checkAutoClose();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    measure();
    checkAutoClose();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [measure, checkAutoClose, faqsList.length]);

  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;

  return (
    <section id="faq" className="relative py-24 lg:py-36">
      <div className="container">
        {/* Section Header */}
        <p className="eyebrow text-ink/60 dark:text-white/60">
          <span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
          {headerContent.badge || "Interactive Knowledgebase"}
        </p>
        <div className="mb-14 mt-8 grid gap-8 lg:mb-20 lg:grid-cols-12 lg:gap-12">
          <h2 className="display-md text-ink dark:text-white lg:col-span-7">
<MaskReveal>
            {headerContent.title}{" "}
            {headerContent.titleHighlight && (
              <span className="text-brand-600 dark:text-accent-500">{headerContent.titleHighlight}</span>
            )}
          </MaskReveal>
</h2>
          <div className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9 lg:self-end">
            <p className="text-[16px] leading-relaxed text-ink/65 dark:text-white/65">
              {headerContent.subtitle || "Scroll down to watch our stacked FAQ cards settle in place as you explore answers."}
            </p>
            <Link href="/faqs" className="btn-pill btn-pill-ghost-dark self-start">
              View all FAQs
            </Link>
          </div>
        </div>

        {/* 2-Column Layout: Stacking Cards on Left + Sticky Guidance Box on Right */}
        <div className="grid md:grid-cols-[1fr_320px] gap-8 items-start">
          
          {/* Left Column: Stacking Sticky FAQ Cards */}
          <div className="flex flex-col gap-3 relative min-w-0">
            {faqsList.map((faq, i) => {
              const isOpen = openIndex === i;
              const top = STACK_TOP + i * STACK_OFFSET;
              const depth = depths[i] ?? 0;
              const scale = isOpen ? 1 : 1 - depth * 0.012;
              const liftY = isOpen ? 0 : -depth * 2;
              const dim = isOpen ? 0 : depth * 0.03;

              return (
                <div
                  key={faq.id}
                  className="sticky"
                  style={{
                    top: `${top}px`,
                    zIndex: isOpen ? 50 : 10 + i,
                  }}
                >
                  <div
                    ref={(el) => { cardRefs.current[i] = el; }}
                    className={`relative rounded-xl border transition-[border-color,box-shadow,background-color] duration-300 ${
                      isOpen
                        ? "border-brand-600 bg-white shadow-[0_20px_50px_-25px_rgba(34,57,169,0.35)] dark:border-accent-500 dark:bg-night-800"
                        : "border-ink/10 bg-white hover:border-ink/25 dark:border-white/10 dark:bg-night-800 dark:hover:border-white/25"
                    }`}
                    style={{
                      transform: `translateY(${liftY}px) scale(${scale})`,
                      transformOrigin: "top center",
                    }}
                  >
                    {dim > 0 && (
                      <div
                        aria-hidden
                        className="absolute inset-0 rounded-xl bg-night pointer-events-none transition-opacity duration-300"
                        style={{ opacity: dim }}
                      />
                    )}

                    <button
                      onClick={() => {
                        if (isOpen) {
                          setOpenIndex(null);
                        } else {
                          lastUserOpenTime.current = Date.now();
                          openScrollY.current = typeof window !== "undefined" ? window.scrollY : 0;
                          setOpenIndex(i);
                        }
                      }}
                      className={`group/q w-full flex items-center justify-between gap-4 p-5 sm:p-6 ${isOpen ? "pb-3 sm:pb-3" : ""} text-left text-[16px] sm:text-[17px] font-medium tracking-tight text-ink dark:text-white transition-colors cursor-pointer`}
                    >
                      <div className="min-w-0 pr-2">
                        <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-ink/40 dark:text-white/40">
                          {faq.category}
                        </span>
                        <span className="mt-1.5 block text-ink transition-colors group-hover/q:text-brand-600 dark:text-white dark:group-hover/q:text-accent-400">{faq.question}</span>
                      </div>
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? "rotate-45 border-brand-600 bg-brand-600 text-white dark:border-accent-500 dark:bg-accent-500 dark:text-night"
                            : "border-ink/15 text-ink dark:border-white/20 dark:text-white"
                        }`}
                        aria-hidden="true"
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>

                    <div
                      className={`grid relative z-10 transition-[grid-template-rows,opacity] duration-350 ease-out ${
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 pb-6 pt-0 text-[15px] leading-relaxed text-ink/65 dark:text-white/65 sm:px-6">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Spacer height for stacking scroll clearance */}
            <div aria-hidden style={{ height: `${faqsList.length * STACK_OFFSET + 30}px` }} />
          </div>

          {/* Right Column: Sticky Guidance Box (8px radius, 24px padding) */}
          <aside className="sticky top-28 self-start">
            <div className="surface-night grain relative overflow-hidden rounded-2xl p-7">
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-600/40 blur-3xl" />
              <span className="bracket-label relative text-white/75">Talk to an architect</span>
              <h3 className="relative mt-6 font-display text-[24px] font-medium leading-tight tracking-tight text-white">
                Need personal guidance?
              </h3>
              <p className="relative mt-3 text-[14px] leading-relaxed text-white/60">
                Our principal engineering architects are ready to evaluate your software architecture and project scope.
              </p>

              <div className="relative mt-6 space-y-1.5 border-t border-white/10 pt-5">
                <a href={telHref} className="flex items-center gap-2 text-[15px] font-medium text-white transition-colors hover:text-accent-400">
                  <Phone className="h-4 w-4 text-accent-400" aria-hidden="true" />
                  <span>{phone}</span>
                </a>
                <p className="text-[12px] text-white/45">{phoneSubtext}</p>
              </div>

              <button type="button" onClick={() => setQuickEnquiryOpen(true)} className="btn-pill btn-pill-light relative mt-7 w-full justify-between">
                Submit quick enquiry
                <span className="btn-pill-icon">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </div>
          </aside>

        </div>
      </div>

      <QuickEnquiryModal
        isOpen={quickEnquiryOpen}
        onClose={() => setQuickEnquiryOpen(false)}
      />
    </section>
  );
}
