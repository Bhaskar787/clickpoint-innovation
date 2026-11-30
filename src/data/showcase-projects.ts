export interface ShowcaseProject {
  id: string;
  name: string;
  subtitle?: string;
  description?: string;
  category: string;
  liveUrl: string;
  displayUrl?: string;
  demoUrl?: string;
  fallbackUrl?: string;
  iconName?: string;
  thumbnailUrl?: string;
  /** Portrait screenshot used instead of thumbnailUrl when the tablet is shown as a phone (mobile view) */
  mobileThumbnailUrl?: string;
  /** How the tablet looks when the site cannot be embedded: custom upload, automatic screenshot, or info card only */
  /** Result of the last server-side embedding check (saved by the admin so the tablet knows instantly) */
  embedStatus?: "embeddable" | "blocked" | "unreachable";
  embedCheckedAt?: string;
  previewMode?: "auto" | "custom" | "none";
  badge?: string;
  status: "live" | "demo" | "preview";
  tags?: string[];
  metrics?: { label: string; value: string }[];
  accentColor?: string;
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: "portfolio",
    name: "Executive Portfolio",
    subtitle: "Full-Stack Software Engineering & Case Studies",
    description:
      "Digital portfolio exploring production engineering archives, full-stack web applications, and interactive micro-interactions.",
    category: "Full-Stack Portfolio",
    liveUrl: "https://www.bhaskarbudha.com.np/",
    displayUrl: "bhaskarbudha.com.np",
    badge: "FEATURED",
    status: "live",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
    metrics: [
      { label: "Performance", value: "100" },
      { label: "Delivery Speed", value: "0.8s" },
    ],
    accentColor: "from-violet-600 to-indigo-600",
  },
  {
    id: "khanal-pariwar",
    name: "Khanal Pariwar",
    subtitle: "Interactive Ancestral Heritage & Lineage Archive",
    description:
      "Digital genealogical database and interactive family tree visualizer mapping complex generational lineages with rich multimedia records.",
    category: "Heritage / Web App",
    liveUrl: "https://khanalpariwar.com/",
    displayUrl: "khanalpariwar.com",
    badge: "LIVE APP",
    status: "live",
    tags: ["Next.js", "NestJS", "PostgreSQL", "Nginx"],
    metrics: [
      { label: "Profiles Indexed", value: "5,000+" },
      { label: "Generations Mapped", value: "14" },
    ],
    accentColor: "from-emerald-500 to-teal-600",
  },
  {
    id: "clickpoint",
    name: "Click Point Innovations",
    subtitle: "Enterprise Engineering & Digital Ecosystem",
    description:
      "Official high-performance studio platform powered by dynamic CMS workflows, 3D interactive hardware shaders, and real-time client analytics.",
    category: "Corporate / AI Agency",
    liveUrl: "https://clickpoint-innovation.vercel.app/",
    displayUrl: "clickpointinnovation.com",
    badge: "CORE HUB",
    status: "live",
    tags: ["Next.js 14", "GSAP", "Prisma", "Tailwind"],
    metrics: [
      { label: "Client Satisfaction", value: "4.9/5" },
      { label: "Avg Delivery", value: "3 Weeks" },
    ],
    accentColor: "from-blue-600 to-violet-600",
  },
  {
    id: "rudrantra",
    name: "Rudrantra E-commerce",
    subtitle: "Headless High-Velocity Digital Commerce",
    description:
      "Modern full-stack e-commerce engine with sub-second checkout, real-time inventory synchronization, and custom payment integrations.",
    category: "E-Commerce / Full-Stack",
    liveUrl: "https://rudranntra.com/",
    displayUrl: "rudranntra.com",
    badge: "PRODUCTION",
    status: "live",
    tags: ["Next.js 14", "Stripe", "PostgreSQL", "Tailwind CSS"],
    metrics: [
      { label: "Checkout Velocity", value: "3x Faster" },
      { label: "Uptime SLA", value: "99.98%" },
    ],
    accentColor: "from-amber-500 to-orange-600",
  },
  {
    id: "bankingkhabar",
    name: "Banking Khabar Portal",
    subtitle: "Financial News & Market Intelligence Platform",
    description:
      "High-throughput digital publishing and real-time market data platform serving financial institutions and individual investors.",
    category: "Fintech / Media",
    liveUrl: "https://bankingkhabarpart.vercel.app/",
    displayUrl: "bankingkhabarpart.vercel.app",
    badge: "PORTAL",
    status: "live",
    tags: ["Next.js", "Node.js", "Redis", "Tailwind"],
    metrics: [
      { label: "Daily Readers", value: "25K+" },
      { label: "Latency", value: "< 200ms" },
    ],
    accentColor: "from-purple-500 to-pink-500",
  },
];