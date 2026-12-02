import { DEFAULT_NAVBAR_DATA } from "./default-navbar-data";
import { SHOWCASE_PROJECTS, ShowcaseProject } from "./showcase-projects";

export interface TabletShowcaseConfig {
  badge: string;
  badgeIcon: string;
  title: string;
  titleHighlight: string;
  subtitle: string;
  projectsTitle: string;
  defaultProjectId?: string;
  projects: ShowcaseProject[];
  /** "Explore more" button shown under the project list (editable in Admin -> Landing Page -> Tablet section) */
  exploreMoreButton?: ExploreMoreButtonConfig;
}

export interface ExploreMoreButtonConfig {
  enabled: boolean;
  label: string;
  href: string;
  openInNewTab?: boolean;
}

export const DEFAULT_EXPLORE_MORE_BUTTON: ExploreMoreButtonConfig = {
  enabled: true,
  label: "Explore more",
  href: "/case-studies",
  openInNewTab: false,
};

export const DEFAULT_TABLET_SHOWCASE_DATA: TabletShowcaseConfig = {
  badge: "Interactive Production Sandbox",
  badgeIcon: "Sparkles",
  title: "Explore Deployed",
  titleHighlight: "Architectures Live",
  subtitle:
    "Browse real websites and web applications directly inside the embedded iPad or select any deployed project from the list.",
  projectsTitle: "Deployed Systems",
  defaultProjectId: "portfolio",
  projects: SHOWCASE_PROJECTS,
  exploreMoreButton: DEFAULT_EXPLORE_MORE_BUTTON,
};

export const DEFAULT_TECH_CATEGORIES = [
  { id: "all", name: "All Technologies" },
  { id: "web", name: "Web Development" },
  { id: "mobile", name: "App Development" },
  { id: "database", name: "Database" },
  { id: "cloud", name: "Cloud Platform" },
];

export const DEFAULT_TECH_ITEMS = [
  // Web Development
  { id: "js", name: "JavaScript", category: "Web Development", tagline: "ES6+ & Asynchronous Engines", iconUrl: "" },
  { id: "nodejs", name: "Node.js", category: "Web Development", tagline: "High-Throughput Microservices", iconUrl: "" },
  { id: "python", name: "Python", category: "Web Development", tagline: "AI Models & Data Pipelines", iconUrl: "" },
  { id: "django", name: "Django", category: "Web Development", tagline: "Secure Python Web Framework", iconUrl: "" },
  { id: "html5", name: "HTML5", category: "Web Development", tagline: "Semantic & Accessible Web", iconUrl: "" },
  { id: "css3", name: "CSS3", category: "Web Development", tagline: "Modern Flexbox & Grid Styling", iconUrl: "" },
  { id: "nextjs", name: "Next.js", category: "Web Development", tagline: "App Router & Full-Stack SSR", iconUrl: "" },
  { id: "reactjs", name: "React.js", category: "Web Development", tagline: "Declarative Component UI", iconUrl: "" },
  { id: "php", name: "PHP", category: "Web Development", tagline: "Server-Side Scripting Engine", iconUrl: "" },
  { id: "laravel", name: "Laravel", category: "Web Development", tagline: "Elegant MVC PHP Framework", iconUrl: "" },
  { id: "figma", name: "Figma", category: "Web Development", tagline: "UI/UX & Interactive Design", iconUrl: "" },
  { id: "wordpress", name: "WordPress", category: "Web Development", tagline: "Headless CMS Solutions", iconUrl: "" },

  // App Development
  { id: "flutter", name: "Flutter", category: "App Development", tagline: "Cross-Platform Mobile Apps", iconUrl: "" },
  { id: "ios", name: "iOS Native", category: "App Development", tagline: "Apple Ecosystem Apps", iconUrl: "" },
  { id: "dart", name: "Dart", category: "App Development", tagline: "Client-Optimized Language", iconUrl: "" },
  { id: "swift", name: "Swift", category: "App Development", tagline: "Native iOS Performance", iconUrl: "" },
  { id: "kotlin", name: "Kotlin", category: "App Development", tagline: "Modern Android Development", iconUrl: "" },
  { id: "react-native", name: "React Native", category: "App Development", tagline: "Native iOS & Android Builds", iconUrl: "" },

  // Database
  { id: "mongodb", name: "MongoDB", category: "Database", tagline: "NoSQL Document Storage", iconUrl: "" },
  { id: "mysql", name: "MySQL", category: "Database", tagline: "Relational Database Engine", iconUrl: "" },
  { id: "postgres", name: "PostgreSQL", category: "Database", tagline: "Enterprise SQL & Vector DB", iconUrl: "" },
  { id: "sqlite", name: "SQLite", category: "Database", tagline: "Embedded Lightweight DB", iconUrl: "" },
  { id: "redis", name: "Redis", category: "Database", tagline: "In-Memory Cache & Key-Value", iconUrl: "" },

  // Cloud Platform
  { id: "aws", name: "AWS", category: "Cloud Platform", tagline: "Enterprise Cloud Infra & AI", iconUrl: "" },
  { id: "gcp", name: "Google Cloud", category: "Cloud Platform", tagline: "Scalable GCP Kubernetes & AI", iconUrl: "" },
  { id: "docker", name: "Docker", category: "Cloud Platform", tagline: "Containerized Workloads", iconUrl: "" },
  { id: "k8s", name: "Kubernetes", category: "Cloud Platform", tagline: "Container Orchestration", iconUrl: "" },
  { id: "cloudflare", name: "Cloudflare", category: "Cloud Platform", tagline: "Edge CDN & DDoS Protection", iconUrl: "" },
  { id: "digitalocean", name: "DigitalOcean", category: "Cloud Platform", tagline: "Developer Cloud Droplets", iconUrl: "" },
];

export const DEFAULT_STATS_HEADER = {
  badge: "Growth Story",
  title: "Numbers that back our",
  titleHighlight: "product obsession",
  subtitle:
    "Proven engineering impact delivered for high-growth tech startups and Fortune 500 enterprises.",
};

export const DEFAULT_STATS_DATA = [
  { id: "growth-rate", value: 89, suffix: "%", label: "Growth in driving business value" },
  { id: "projects-delivered", value: 350, suffix: "+", label: "Successful projects delivered" },
  { id: "team-size", value: 150, suffix: "+", label: "Skilled engineering professionals" },
  { id: "tech-experts", value: 50, suffix: "+", label: "Cutting-edge tech stack experts" },
  { id: "active-clients", value: 200, suffix: "+", label: "Global clients trusting our solutions" },
  { id: "years-exp", value: 8, suffix: "+", label: "Years pioneering AI-driven products" },
];

export const DEFAULT_BLOG_HEADER = {
  badge: "Insights & Engineering Blog",
  title: "Our Latest &",
  titleHighlight: "Popular Blogs",
  subtitle: "Technical guides, AI integration blueprints, and full-stack software insights from our engineering leads.",
  selectedBlogIds: [] as string[],
};

export const DEFAULT_TIMELINE_HEADER = {
  badge: "Our Growth Story",
  title: "A Decade of Technical",
  titleHighlight: "Excellence",
  subtitle: "From a 4-person studio to an AI-first digital partner.",
};

export const DEFAULT_TESTIMONIALS_HEADER = {
  badge: "Client Proof & Verified Reviews",
  title: "Trusted by tech leaders",
  titleHighlight: "worldwide",
  subtitle: "See how our AI & software engineering pods drive measurable ROI for startups and enterprise platforms.",
};

export const DEFAULT_FAQ_HEADER = {
  badge: "Interactive Knowledgebase",
  title: "Frequently Asked",
  titleHighlight: "Questions",
  subtitle: "Scroll down to watch our stacked FAQ cards settle in place as you explore answers.",
  selectedFaqIds: [] as string[],
};

export const DEFAULT_FAQ_PAGE_HEADER = {
  badge: "Interactive Knowledgebase",
  title: "Frequently Asked",
  titleHighlight: "Questions",
  subtitle: "Everything you need to know about our engineering pods, security, billing, and AI capabilities.",
};

export const DEFAULT_FOOTER_DATA = {
  logoUrl: "https://res.cloudinary.com/dapi1jlc/image/upload/v1785998195/clickpoint_innovation/c9olq47p41iy7wbkmgxf.png",
  logoText: "Clickpoint Innovations",
  description: "An AI-first digital partner helping ambitious teams design, build, and scale software that compounds.",
  socialLinks: {
    linkedin: "https://linkedin.com",
    twitter: "https://twitter.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
  },
  columns: [
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Events & Journey", href: "/events" },
        { label: "Careers", href: "/careers" },
        { label: "Case Studies", href: "/case-studies" },
        { label: "Testimonials", href: "/testimonials" },
        { label: "Blog & Insights", href: "/blog" },
        { label: "FAQs", href: "/faqs" },
        { label: "Contact Us", href: "/contact" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "AI MVP Development", href: "/services/ai-mvp-development" },
        { label: "Custom Software Engineering", href: "/services/custom-software-engineering" },
        { label: "Autonomous AI Agents", href: "/services/autonomous-ai-agents" },
        { label: "Cloud & DevOps Scaling", href: "/services/cloud-devops-scaling" },
      ],
    },
    {
      title: "Portfolio",
      links: [
        { label: "FinTech & Banking", href: "/portfolio/fintech" },
        { label: "HealthTech & MedTech", href: "/portfolio/healthcare" },
        { label: "SaaS & Enterprise", href: "/portfolio/saas" },
        { label: "E-Commerce & Retail", href: "/portfolio/ecommerce" },
      ],
    },
  ],
  copyrightText: "© 2026 Clickpoint Innovation Technologies. All rights reserved.",
  bottomLinks: [
    { label: "Privacy Policy", href: "/contact" },
    { label: "Terms of Service", href: "/contact" },
  ],
};

export const DEFAULT_LANDING_DATA = {
  navbar: DEFAULT_NAVBAR_DATA,
  hero: {
    badge: "Next-Gen Engineering Studio",
    badgeSubtext: "AI & Cloud Architecture",
    title: "Empowering Business with",
    titleHighlight: "Clickpoint Precision",
    subtitle: "From Autonomous AI Agents to enterprise-grade web applications, we design and scale custom software built to outpace your competition.",
    pillars: [
      "Custom AI & LLM Systems",
      "High-Performance Backend",
      "Enterprise SOC2 Security",
    ],
    primaryCtaText: "Start Your Project",
    primaryCtaLink: "/contact",
    secondaryCtaText: "Explore Case Studies",
    secondaryCtaLink: "/case-studies",
    estimatorTitle: "Instant Development Estimator",
    estimatorMvpTitle: "AI MVP / Prototype",
    estimatorMvpSubtext: "Fast 2-4 week launch",
    estimatorMvpWeeks: 3,
    estimatorScaleTitle: "Full Enterprise Product",
    estimatorScaleSubtext: "Scalable Architecture",
    estimatorScaleWeeks: 8,
    socialProofText: "Engineered 50+ successful web & AI applications",
    imageUrl: "",
    showcaseBadgeTopLeftLabel: "System SLA",
    showcaseBadgeTopLeft: "99.9% Uptime",
    showcaseBadgeTopLeftIcon: "activity",
    showcaseBadgeBottomRightLabel: "AI Core",
    showcaseBadgeBottomRight: "Autonomous RAG",
    showcaseBadgeBottomRightIcon: "sparkles",
  },
  tabletShowcase: DEFAULT_TABLET_SHOWCASE_DATA,
  statsHeader: DEFAULT_STATS_HEADER,
  stats: DEFAULT_STATS_DATA,
  servicesHeader: {
    badge: "Core Engineering Capabilities",
    title: "Software Solutions Built for",
    titleHighlight: "Scale & Speed",
    subtitle: "From custom web platforms to autonomous AI agents, we deliver end-to-end engineering excellence.",
  },
  techStackHeader: {
    badge: "Tech Stack & Architecture",
    title: "Built with Modern",
    titleHighlight: "Battle-Tested Technologies",
    subtitle: "We leverage cutting-edge frameworks, cloud platforms, and AI SDKs to build enterprise-grade software.",
  },
  techCategories: DEFAULT_TECH_CATEGORIES,
  techItems: DEFAULT_TECH_ITEMS,
  industriesHeader: {
    badge: "Domain Expertise",
    title: "Tailored Tech for Every",
    titleHighlight: "Industry Sector",
    subtitle: "We build specialized software architectures compliant with strict industry regulations and security standards.",
  },
  journeyHeader: DEFAULT_TIMELINE_HEADER,
  timelineHeader: DEFAULT_TIMELINE_HEADER,
  testimonialsHeader: DEFAULT_TESTIMONIALS_HEADER,
  blogHeader: DEFAULT_BLOG_HEADER,
  faqHeader: DEFAULT_FAQ_HEADER,
  faqsHeader: DEFAULT_FAQ_HEADER,
  faqPageHeader: DEFAULT_FAQ_PAGE_HEADER,
  footer: DEFAULT_FOOTER_DATA,
  footerData: DEFAULT_FOOTER_DATA,
  ctaBanner: {
    badge: "Ready to Scale?",
    title: "Let's Build Your Next",
    titleHighlight: "Breakthrough Product",
    subtitle: "Partner with our engineering team to design, build, and launch software systems that outperform.",
    buttonText: "Schedule Technical Consultation",
    buttonLink: "/contact",
    secondaryButtonText: "Explore Case Studies",
    secondaryButtonLink: "/case-studies",
  },
};