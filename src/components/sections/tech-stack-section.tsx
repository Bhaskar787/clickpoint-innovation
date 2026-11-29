"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layers, Code2, Cpu } from "lucide-react";
import {
  JavaScriptIcon,
  NodeJSIcon,
  PythonIcon,
  DjangoIcon,
  HTMLIcon,
  CSSIcon,
  NextJSIcon,
  ReactJSIcon,
  PHPIcon,
  LaravelIcon,
  FigmaIcon,
  WordpressIcon,
  FlutterIcon,
  IOSIcon,
  DartIcon,
  SwiftIcon,
  KotlinIcon,
  ReactNativeIcon,
  MongoDBIcon,
  MySQLIcon,
  PostgresIcon,
  SQLiteIcon,
  RedisIcon,
  AWSIcon,
  GoogleCloudIcon,
  DockerIcon,
  KubernetesIcon,
  CloudflareIcon,
  DigitalOceanIcon,
} from "@/components/common/icons/tech-icons";
import { DEFAULT_LANDING_DATA, DEFAULT_TECH_CATEGORIES, DEFAULT_TECH_ITEMS } from "@/data/default-landing-data";

import { MaskReveal } from "@/components/common/mask-reveal";
// Fallback Built-in Icon Map by ID
const BUILTIN_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  js: JavaScriptIcon,
  nodejs: NodeJSIcon,
  python: PythonIcon,
  django: DjangoIcon,
  html5: HTMLIcon,
  css3: CSSIcon,
  nextjs: NextJSIcon,
  reactjs: ReactJSIcon,
  php: PHPIcon,
  laravel: LaravelIcon,
  figma: FigmaIcon,
  wordpress: WordpressIcon,
  flutter: FlutterIcon,
  ios: IOSIcon,
  dart: DartIcon,
  swift: SwiftIcon,
  kotlin: KotlinIcon,
  "react-native": ReactNativeIcon,
  mongodb: MongoDBIcon,
  mysql: MySQLIcon,
  postgres: PostgresIcon,
  sqlite: SQLiteIcon,
  redis: RedisIcon,
  aws: AWSIcon,
  gcp: GoogleCloudIcon,
  docker: DockerIcon,
  k8s: KubernetesIcon,
  cloudflare: CloudflareIcon,
  digitalocean: DigitalOceanIcon,
};

interface TechStackSectionProps {
  initialHeader?: any;
  initialCategories?: any[];
  initialItems?: any[];
}

export default function TechStackSection({
  initialHeader,
  initialCategories,
  initialItems,
}: TechStackSectionProps = {}) {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [techHeader, setTechHeader] = useState<any>(initialHeader || DEFAULT_LANDING_DATA.techStackHeader);
  const [categories, setCategories] = useState<any[]>(
    initialCategories && initialCategories.length > 0 ? initialCategories : DEFAULT_TECH_CATEGORIES
  );
  const [techItems, setTechItems] = useState<any[]>(
    initialItems && initialItems.length > 0 ? initialItems : DEFAULT_TECH_ITEMS
  );

  useEffect(() => {
    if (!initialHeader || !initialCategories || !initialItems) {
      async function loadTechStackData() {
        try {
          const res = await fetch("/api/landing");
          const json = await res.json();
          if (json.success && json.data) {
            if (json.data.techStackHeader && !initialHeader) {
              setTechHeader({
                ...DEFAULT_LANDING_DATA.techStackHeader,
                ...json.data.techStackHeader,
              });
            }
            if (json.data.techCategories && json.data.techCategories.length > 0 && !initialCategories) {
              setCategories(json.data.techCategories);
            }
            if (json.data.techItems && json.data.techItems.length > 0 && !initialItems) {
              setTechItems(json.data.techItems);
            }
          }
        } catch (err) {
          console.warn("Using default tech stack data:", err);
        }
      }

      loadTechStackData();
    }
  }, [initialHeader, initialCategories, initialItems]);

  const filteredTech =
    activeCategory === "ALL" || activeCategory === "all"
      ? techItems
      : techItems.filter((item) => item.category === activeCategory || item.category === activeCategory.toLowerCase());

  if (!techItems || techItems.length < 8) return null;

  const pill = (active: boolean) =>
    `rounded-full border px-4 py-2 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors duration-300 cursor-pointer ${
      active ? "bg-ink text-white border-ink dark:bg-white dark:text-night dark:border-white" : "border-ink/15 text-ink/65 hover:border-ink/40 hover:text-ink dark:border-white/15 dark:text-white/65 dark:hover:border-white/40 dark:hover:text-white"
    }`;

  return (
    <section className="relative overflow-hidden py-24 lg:py-36">
      <div className="container">
        <p className="eyebrow text-ink/60 dark:text-white/60">
          <span className="h-1.5 w-1.5 bg-accent-500" aria-hidden="true" />
          {techHeader.badge || "Tech Stack & Architecture"}
        </p>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <h2 className="display-md text-ink dark:text-white lg:col-span-7">
<MaskReveal>
            {techHeader.title || "Built with Modern"}{" "}
            <span className="text-brand-600 dark:text-accent-500">
              {techHeader.titleHighlight || "Battle-Tested Technologies"}
            </span>
          </MaskReveal>
</h2>
          <p className="text-[16px] leading-relaxed text-ink/65 dark:text-white/65 lg:col-span-4 lg:col-start-9 lg:self-end">
            {techHeader.subtitle || "We leverage cutting-edge frameworks, cloud platforms, and AI SDKs to build enterprise-grade software."}
          </p>
        </div>

        {/* Category filter */}
        <div className="mt-12 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter technologies">
          <button
            role="tab"
            aria-selected={activeCategory === "ALL" || activeCategory === "all"}
            onClick={() => setActiveCategory("ALL")}
            className={pill(activeCategory === "ALL" || activeCategory === "all")}
          >
            All
          </button>
          {categories.filter((cat) => cat.id !== "all" && cat.name !== "All Technologies").map((cat) => (
            <button
              key={cat.id || cat.name}
              role="tab"
              aria-selected={activeCategory === cat.name}
              onClick={() => setActiveCategory(cat.name)}
              className={pill(activeCategory === cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Logo wall: hairline grid, grayscale until hovered */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-3 border-l border-t border-ink/10 dark:border-white/10 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredTech.map((item) => {
              const BuiltinIcon = BUILTIN_ICONS[item.id] || BUILTIN_ICONS[item.name.toLowerCase().replace(/[^a-z0-9]+/g, "")];

              return (
                <motion.div
                  key={item.id || item.name}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  title={`${item.name} (${item.category})`}
                  className="group relative flex aspect-square flex-col items-center justify-center gap-3 border-b border-r border-ink/10 p-3 text-center transition-colors duration-300 hover:bg-ink/[0.025] dark:border-white/10 dark:hover:bg-white/[0.03]"
                >
                  <div className="flex h-9 w-9 items-center justify-center opacity-60 grayscale transition-all duration-500 group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0">
                    {item.iconUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.iconUrl} alt="" className="h-9 w-9 object-contain" />
                    ) : BuiltinIcon ? (
                      <BuiltinIcon className="h-9 w-9 text-ink dark:text-white" />
                    ) : (
                      <Code2 className="h-7 w-7 text-brand-600" />
                    )}
                  </div>
                  <h3 className="max-w-full truncate px-1 text-[12px] font-medium tracking-wide text-ink/60 transition-colors group-hover:text-ink dark:text-white/55 dark:group-hover:text-white">
                    {item.name}
                  </h3>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
