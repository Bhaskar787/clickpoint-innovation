import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import HeroCinematic from "@/components/sections/hero-cinematic";
import ProductsShowcase from "@/components/sections/products-showcase";
import MarqueeBand from "@/components/sections/marquee-band";
import StatsSection from "@/components/sections/stats-section";
import Services from "@/components/sections/services";
import TechStackSection from "@/components/sections/tech-stack-section";
import IndustriesSection from "@/components/sections/industries-section";
import TestimonialsSection from "@/components/sections/testimonials-section";
import FaqSection from "@/components/sections/faq-section";
import CtaSection from "@/components/sections/cta-section";
import { getLandingPageData } from "@/server/actions/landing";
import { getApprovedTestimonials } from "@/server/actions/testimonials";
import { getFaqs } from "@/server/actions/faqs";
import { getContactPage } from "@/server/actions/contact";
import { getServicesPage } from "@/server/actions/services";
import { getIndustriesPage } from "@/server/actions/industries";
import { SERVICES_DATA, INDUSTRIES_DATA } from "@/data/landing-data";

export const dynamic = "force-dynamic";

// Number of FAQs shown in the homepage preview stack before linking out to /faqs
const HOMEPAGE_FAQ_PREVIEW_COUNT = 6;

export default async function Home() {
  const [
    landingData,
    approvedTestimonials,
    faqs,
    contactContent,
    servicesPageContent,
    industriesPageContent,
  ] = await Promise.all([
    getLandingPageData(),
    getApprovedTestimonials(),
    getFaqs(),
    getContactPage(),
    getServicesPage(),
    getIndustriesPage(),
  ]);

  // FAQs Manual Filter
  const selectedFaqIds: string[] =
    landingData?.faqHeader?.selectedFaqIds ||
    landingData?.faqsHeader?.selectedFaqIds ||
    [];
  const landingFaqs =
    selectedFaqIds.length > 0
      ? faqs.filter((f) => selectedFaqIds.includes(f.id))
      : faqs.slice(0, HOMEPAGE_FAQ_PREVIEW_COUNT);

  // Services Manual Filter
  const selectedServiceIds: string[] = landingData?.servicesHeader?.selectedServiceIds || [];
  const allServices = (servicesPageContent as any)?.services || SERVICES_DATA;
  const landingServices =
    selectedServiceIds.length > 0
      ? allServices.filter((s: any) => selectedServiceIds.includes(s.id))
      : undefined;

  // Industries Manual Filter
  const selectedIndustryIds: string[] = landingData?.industriesHeader?.selectedIndustryIds || [];
  const allIndustries = (industriesPageContent as any)?.industries || INDUSTRIES_DATA;
  const landingIndustries =
    selectedIndustryIds.length > 0
      ? allIndustries.filter((i: any) => selectedIndustryIds.includes(i.id))
      : undefined;

  // Testimonials Manual Filter
  const selectedTestimonialIds: string[] = landingData?.testimonialsHeader?.selectedTestimonialIds || [];
  const landingTestimonials =
    selectedTestimonialIds.length > 0
      ? approvedTestimonials.filter((t: any) => selectedTestimonialIds.includes(t.id))
      : approvedTestimonials;

  // Social proof for the hero rail, computed server-side from approved testimonials
  const ratedTestimonials = approvedTestimonials.filter((t: any) => typeof t.rating === "number");
  const heroRating =
    ratedTestimonials.length > 0
      ? {
          average: (
            ratedTestimonials.reduce((sum: number, t: any) => sum + t.rating, 0) / ratedTestimonials.length
          ).toFixed(1),
          count: ratedTestimonials.length,
        }
      : undefined;

  return (
    <main className="relative bg-background text-ink">
      <Navbar initialData={landingData?.navbar} transparentOnTop />
      {/* 1 · Cinematic hero (dark) */}
      <HeroCinematic initialData={landingData?.hero} rating={heroRating} />
      {/* 2 · Value statement + stats (light) */}
      <StatsSection initialHeader={landingData?.statsHeader} initialStats={landingData?.stats} />
      {/* 3 · Services (dark) */}
      <Services initialHeader={landingData?.servicesHeader} initialServices={landingServices} />
      {/* Kinetic capability ribbon (CMS service titles) bridging services → products */}
      <MarqueeBand items={(allServices || []).map((s: any) => s.title).filter(Boolean).slice(0, 8)} />
      {/* 4 · Our own products — Rudranntra (dark) */}
      <ProductsShowcase />
      <TechStackSection initialHeader={landingData?.techStackHeader} initialCategories={landingData?.techCategories} initialItems={landingData?.techItems} />
      <IndustriesSection initialHeader={landingData?.industriesHeader} initialIndustries={landingIndustries} />
      <TestimonialsSection initialHeader={landingData?.testimonialsHeader} initialTestimonials={landingTestimonials} />
      <FaqSection
        initialHeader={landingData?.faqHeader || landingData?.faqsHeader}
        initialFaqs={landingFaqs}
        phone={contactContent.contactInfo.phone}
        phoneSubtext={contactContent.contactInfo.phoneSubtext}
      />
      {/* Closing CTA + footer (dark) */}
      <CtaSection initialData={landingData?.ctaBanner} />
      <Footer initialData={landingData?.footer || landingData?.footerData} />
    </main>
  );
}
