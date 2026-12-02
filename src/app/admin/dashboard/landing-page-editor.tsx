"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Edit2,
  Globe,
  Tag,
  Type,
  Search,
  Loader2,
  UploadCloud,
  X,
  ImageIcon,
  CheckCircle2,
  Boxes,
  Layers,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Navigation,
  Link as LinkIcon,
  Layout,
  MessageSquare,
  Zap,
  ArrowLeft,
  Settings,
  TrendingUp,
  Sliders,
  Check,
  Building,
  HelpCircle,
  BookOpen,
  Star,
  Milestone,
  FileCode,
  SlidersHorizontal,
  Calculator,
  Code2,
  Grid,
  Laptop,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionNavSidebar } from "@/components/admin/dashboard/section-nav-sidebar";
import {
  DEFAULT_NAVBAR_DATA,
  DEFAULT_NAVBAR_SERVICES_CONFIG,
  DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
  DEFAULT_COMPANY_NAV_LINKS,
  CompanyNavItem,
} from "@/data/default-navbar-data";
import {
  DEFAULT_LANDING_DATA,
  DEFAULT_TECH_CATEGORIES,
  DEFAULT_TECH_ITEMS,
  DEFAULT_STATS_HEADER,
  DEFAULT_STATS_DATA,
  DEFAULT_FOOTER_DATA,
  DEFAULT_TABLET_SHOWCASE_DATA,
  DEFAULT_EXPLORE_MORE_BUTTON,
  TabletShowcaseConfig,
} from "@/data/default-landing-data";
import { ShowcaseProject } from "@/data/showcase-projects";
import { SERVICES_DATA, INDUSTRIES_DATA } from "@/data/landing-data";
import { IndustryIcon, ServiceIcon } from "@/components/ui/industry-icon";
import { ShowcaseBadgeIcon, SHOWCASE_BADGE_ICONS } from "@/components/ui/showcase-badge-icon";

/** Optional portrait screenshot used in the phone (mobile) view when the site blocks embedding. */
function MobilePreviewUploader({ imageUrl, onImageChange }: { imageUrl: string; onImageChange: (url: string) => void }) {
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function uploadFile(file: File) {
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Please choose a PNG, JPG, WEBP or GIF image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image is too large. Maximum size is 5 MB");
      return;
    }
    setIsUploading(true);
    const toastId = toast.loading("Uploading mobile preview...");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "showcase");
      if (imageUrl) fd.append("previousUrl", imageUrl);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        onImageChange(data.url);
        toast.success("Mobile preview uploaded. Click Update Project to save.", { id: toastId });
      } else {
        toast.error(data.error || "Upload failed", { id: toastId });
      }
    } catch (err: any) {
      toast.error(err.message || "Upload failed", { id: toastId });
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
        Mobile Preview (optional, shown in the phone view when the site blocks embedding)
      </label>
      <p className="text-[10px] text-slate-500 dark:text-slate-400">
        Tip: open the site in Chrome, press F12, switch on the device toolbar (iPhone 14, 390 x 844), then use
        Cmd/Ctrl+Shift+P → &quot;Capture screenshot&quot; and upload it here. Without it, the desktop preview is shown.
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) uploadFile(f);
        }}
      />
      <div className="flex items-center gap-3">
        {imageUrl ? (
          <div className="h-28 w-[52px] shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
            <img src={imageUrl} alt="Mobile preview" className="h-full w-full object-cover object-top" />
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            {isUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
            {imageUrl ? "Replace mobile image" : "Upload mobile image"}
          </button>
          {imageUrl && (
            <button
              type="button"
              onClick={() => onImageChange("")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-900/50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface PreviewImageUploaderProps {
  mode: "auto" | "custom" | "none";
  onModeChange: (m: "auto" | "custom" | "none") => void;
  imageUrl: string;
  onImageChange: (url: string) => void;
  liveUrl: string;
}

const PREVIEW_MAX_BYTES = 5 * 1024 * 1024;
const PREVIEW_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/** Fallback screenshot picker: custom upload / automatic screenshot / info card only. */
function PreviewImageUploader({ mode, onModeChange, imageUrl, onImageChange, liveUrl }: PreviewImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [autoFailed, setAutoFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const normalizedLive = /^https?:\/\//.test(liveUrl.trim()) ? liveUrl.trim() : liveUrl.trim() ? `https://${liveUrl.trim()}` : "";
  const autoSrc = normalizedLive ? `https://image.thum.io/get/width/1280/crop/900/noanimate/${normalizedLive}` : "";

  async function uploadFile(file: File) {
    if (!PREVIEW_TYPES.includes(file.type)) {
      toast.error("Please choose a PNG, JPG, WEBP or GIF image");
      return;
    }
    if (file.size > PREVIEW_MAX_BYTES) {
      toast.error("Image is too large. Maximum size is 5 MB");
      return;
    }
    setIsUploading(true);
    const toastId = toast.loading("Uploading preview image...");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "showcase");
      if (imageUrl) fd.append("previousUrl", imageUrl); // old file is cleaned up on replace
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        onImageChange(data.url);
        onModeChange("custom");
        toast.success("Preview image uploaded. Click Update Project to save.", { id: toastId });
      } else {
        toast.error(data.error || "Upload failed", { id: toastId });
      }
    } catch (err: any) {
      toast.error(err.message || "Upload failed", { id: toastId });
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const modes: { id: "auto" | "custom" | "none"; title: string; desc: string }[] = [
    { id: "auto", title: "Auto screenshot", desc: "Captured from the live URL" },
    { id: "custom", title: "Custom image", desc: "Upload your own" },
    { id: "none", title: "Info card", desc: "No image, text only" },
  ];

  const customMissing = mode === "custom" && !imageUrl;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
          Fallback Preview (shown inside the tablet when the site blocks embedding)
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onModeChange(m.id)}
            className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
              mode === m.id
                ? "border-violet-500 bg-violet-50 dark:bg-violet-950/40 ring-1 ring-violet-500/30"
                : "border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900"
            }`}
          >
            <p className={`text-[11px] font-bold ${mode === m.id ? "text-violet-700 dark:text-violet-300" : "text-slate-800 dark:text-slate-200"}`}>
              {m.title}
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">{m.desc}</p>
          </button>
        ))}
      </div>

      {mode === "custom" && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) uploadFile(f);
          }}
          className={`rounded-xl border-2 border-dashed p-3 transition-colors ${
            dragOver
              ? "border-violet-500 bg-violet-50 dark:bg-violet-950/40"
              : "border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={PREVIEW_TYPES.join(",")}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadFile(f);
            }}
          />

          {imageUrl ? (
            <div className="space-y-2">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
                <img src={imageUrl} alt="Fallback preview" className="h-full w-full object-cover object-top" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 dark:border-violet-800/60 bg-violet-50 dark:bg-violet-950/40 px-3 py-1.5 text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:bg-violet-100 disabled:opacity-50 cursor-pointer"
                >
                  {isUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
                  Replace image
                </button>
                <button
                  type="button"
                  onClick={() => onImageChange("")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 hover:border-red-300 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-1.5 py-6 text-slate-500 dark:text-slate-400 cursor-pointer disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <UploadCloud className="h-6 w-6" />}
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isUploading ? "Uploading..." : "Click to upload or drag & drop a screenshot"}
              </span>
              <span className="text-[10px]">PNG, JPG, WEBP or GIF · max 5 MB · best 1280×800</span>
            </button>
          )}
        </div>
      )}

      {customMissing && (
        <p className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
          No image uploaded yet. Until you add one, the automatic screenshot is used instead.
        </p>
      )}

      {mode === "auto" && (
        <div className="space-y-1.5">
          {autoSrc && !autoFailed ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
              <img
                key={autoSrc}
                src={autoSrc}
                alt="Automatic screenshot preview"
                onError={() => setAutoFailed(true)}
                className="h-full w-full object-cover object-top"
              />
            </div>
          ) : (
            <p className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
              {autoSrc ? "Automatic screenshot is not available for this URL. Visitors will see the info card, or upload a custom image." : "Enter the Live Site URL to see an automatic screenshot."}
            </p>
          )}
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            Taken automatically from the Live Site URL. It may take a few seconds the first time.
          </p>
        </div>
      )}

      {mode === "none" && (
        <p className="text-[10px] text-slate-500 dark:text-slate-400">
          Visitors will see a clean card with the project name, description and a &ldquo;Visit live site&rdquo; button.
        </p>
      )}
    </div>
  );
}

interface FileUploadControlProps {
  label: string;
  value: string;
  placeholder?: string;
  helperText?: string;
  onChange: (val: string) => void;
}

function FileUploadControl({
  label,
  value,
  placeholder,
  helperText,
  onChange,
}: FileUploadControlProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const toastId = toast.loading("Uploading image to Cloudinary...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (value) {
        formData.append("previousUrl", value);
      }

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success && data.url) {
        onChange(data.url);
        toast.success("Successfully uploaded image!", { id: toastId });
      } else {
        toast.error(data.error || "Failed to upload image", { id: toastId });
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to upload image", { id: toastId });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          {label}
        </label>
        {helperText && (
          <span className="text-[10px] text-slate-400 font-normal">{helperText}</span>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="relative w-full">
          <input
            type="text"
            placeholder={placeholder || "Image URL or file path..."}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 font-mono"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <ImageIcon className="h-3.5 w-3.5" />
          </span>

          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                toast.info("Cleared image URL");
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 cursor-pointer"
              title="Clear Image URL"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-violet-200 dark:border-violet-800/60 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 text-xs font-semibold hover:bg-violet-100 dark:hover:bg-violet-900/60 transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <UploadCloud className="h-3.5 w-3.5" />
              <span>Upload Cloudinary</span>
            </>
          )}
        </button>
      </div>

      {value && value.trim() !== "" && (
        <div className="mt-2 p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center gap-3">
          <div className="relative h-10 w-28 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-900 shrink-0 flex items-center justify-center p-1">
            <img src={value} alt="Preview" className="h-full w-auto object-contain" />
          </div>
          <div className="flex-1 overflow-hidden text-[11px]">
            <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
              {value.includes("cloudinary.com") ? "Cloudinary Asset" : value}
            </p>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
              Active on Live Page
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// 12 LANDING PAGE SECTION CARDS METADATA
const LANDING_SECTIONS_CATALOG = [
  {
    id: "navbar",
    number: "01",
    title: "Header Navbar & Brand Logo",
    icon: Navigation,
    desc: "Configure Brand Logo image/text, Navigation Titles, and Company Dropdown links (`/about`, `/journey`, `/careers`, `/case-studies`, `/testimonials`, `/blog`, `/faqs`, `/contact`).",
    badge: "Header Navbar",
  },
  {
    id: "hero",
    number: "02",
    title: "Hero Section & Conversion Copy",
    icon: Zap,
    desc: "Headline titles, pill badge subtext, hero subtitle, and primary/secondary CTA action buttons.",
    badge: "Hero Section",
  },
  {
    id: "tabletShowcase",
    number: "02.B",
    title: "Interactive Tablet Browser & Live Showcase",
    icon: Laptop,
    desc: "Badge, icon, headline, orange highlight, subtitle, and live project URLs for the interactive iPad mini-browser on the landing page.",
    badge: "Tablet Showcase",
  },
  {
    id: "stats",
    number: "03",
    title: "Stats & Key Metrics Bar",
    icon: TrendingUp,
    desc: "Configure the section badge, title, subtitle, and add/edit/reorder/remove any number of animated stat counters.",
    badge: "Metrics Bar",
  },
  {
    id: "services",
    number: "04",
    title: "Services Capability Header",
    icon: Layout,
    desc: "Core capabilities badge, headline, and service section description.",
    badge: "Services Section",
  },
  {
    id: "techstack",
    number: "05",
    title: "Tech Stack & Architecture Grid",
    icon: FileCode,
    desc: "Frameworks, AI SDKs, cloud database integrations, and tech stack subheadings.",
    badge: "Tech Stack",
  },
  {
    id: "industries",
    number: "06",
    title: "Industries Domain Expertise Header",
    icon: Building,
    desc: "FinTech, HealthTech, E-Commerce, SaaS & Enterprise domain headers.",
    badge: "Industries Section",
  },
  {
    id: "timeline",
    number: "07",
    title: "Timeline & Our Journey Header",
    icon: Milestone,
    desc: "Milestones, growth timeline section badge, headline, and subtitle.",
    badge: "Timeline Section",
  },
  {
    id: "testimonials",
    number: "08",
    title: "Testimonials & Verified Impact",
    icon: Star,
    desc: "Client review stats, rating trust metrics bar, and testimonial section badge.",
    badge: "Testimonials Section",
  },
  {
    id: "blog",
    number: "09",
    title: "Blog & Engineering Insights Section",
    icon: BookOpen,
    desc: "Technical publication header, badge, and latest blog cards preview configuration.",
    badge: "Blog Section",
  },
  {
    id: "faqs",
    number: "10",
    title: "Help & FAQ Knowledgebase Section",
    icon: HelpCircle,
    desc: "Common questions section header, subtext, and quick contact fallback number.",
    badge: "FAQ Section",
  },
  {
    id: "cta",
    number: "11",
    title: "Call to Action (CTA) Banner",
    icon: Zap,
    desc: "Bottom conversion banner headline, gradient callout, and consultation booking CTA button.",
    badge: "CTA Banner",
  },
  {
    id: "footer",
    number: "12",
    title: "Footer Navigation & Brand Credits",
    icon: Globe,
    desc: "Footer copyright text, brand tagline, social links, and legal links.",
    badge: "Footer Section",
  },
];

interface LandingPageEditorProps {
  sectionId?: string | null;
  onCloseSection?: () => void;
}

export default function LandingPageEditor({ sectionId, onCloseSection }: LandingPageEditorProps) {
  const [landingData, setLandingData] = useState<any>(DEFAULT_LANDING_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // View mode: "grid" (12 Cards Overview Grid, default) or "split" (2-Column Configure Workspace)
  const [viewMode, setViewMode] = useState<"grid" | "split">(sectionId ? "split" : "grid");
  // Active Selected Section for Dedicated Configuration
  const [activeSectionId, setActiveSectionId] = useState<string>(sectionId || "navbar");

  // Sync prop changes
  useEffect(() => {
    if (sectionId) {
      setActiveSectionId(sectionId);
      setViewMode("split");
    } else {
      setViewMode("grid");
    }
  }, [sectionId]);

  // Available items for manual selection on landing page
  const [availableFaqs, setAvailableFaqs] = useState<any[]>([]);
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [availableIndustries, setAvailableIndustries] = useState<any[]>([]);
  const [availableTestimonials, setAvailableTestimonials] = useState<any[]>([]);
  const [availableBlogPosts, setAvailableBlogPosts] = useState<any[]>([]);

  useEffect(() => {
    if (activeSectionId === "faqs" || activeSectionId === "faq") {
      async function loadFaqsForSelector() {
        try {
          const res = await fetch("/api/faqs");
          const json = await res.json();
          if (json.success && Array.isArray(json.data)) {
            setAvailableFaqs(json.data);
          }
        } catch (err) {
          console.warn("Failed to load FAQs for selector:", err);
        }
      }
      loadFaqsForSelector();
    }

    if (activeSectionId === "services" || activeSectionId === "navbar") {
      async function loadServicesForSelector() {
        try {
          const res = await fetch("/api/services");
          const json = await res.json();
          if (json.success && json.data && Array.isArray(json.data.services) && json.data.services.length > 0) {
            setAvailableServices(json.data.services);
          } else {
            setAvailableServices(SERVICES_DATA);
          }
        } catch (err) {
          setAvailableServices(SERVICES_DATA);
        }
      }
      loadServicesForSelector();
    }

    if (activeSectionId === "industries" || activeSectionId === "navbar") {
      async function loadIndustriesForSelector() {
        try {
          const res = await fetch("/api/industries");
          const json = await res.json();
          if (json.success && json.data && Array.isArray(json.data.industries) && json.data.industries.length > 0) {
            setAvailableIndustries(json.data.industries);
          } else {
            setAvailableIndustries(INDUSTRIES_DATA);
          }
        } catch (err) {
          setAvailableIndustries(INDUSTRIES_DATA);
        }
      }
      loadIndustriesForSelector();
    }

    if (activeSectionId === "testimonials") {
      async function loadTestimonialsForSelector() {
        try {
          const res = await fetch("/api/testimonials");
          const json = await res.json();
          if (json.success && json.data && Array.isArray(json.data.testimonials)) {
            const approved = json.data.testimonials.filter((t: any) => t.status === "APPROVED" || !t.status);
            setAvailableTestimonials(approved);
          }
        } catch (err) {
          console.warn("Failed to load testimonials for selector:", err);
        }
      }
      loadTestimonialsForSelector();
    }

    if (activeSectionId === "blog") {
      async function loadBlogsForSelector() {
        try {
          const res = await fetch("/api/blog/posts");
          const json = await res.json();
          if (json.success && Array.isArray(json.data)) {
            setAvailableBlogPosts(json.data);
          } else {
            const res2 = await fetch("/api/blog");
            const json2 = await res2.json();
            if (json2.success && json2.data && Array.isArray(json2.data.posts)) {
              setAvailableBlogPosts(json2.data.posts);
            }
          }
        } catch (err) {
          console.warn("Failed to load blog posts for selector:", err);
        }
      }
      loadBlogsForSelector();
    }
  }, [activeSectionId]);

  // New Company Dropdown Item Input State (Inside Navbar Config)
  const [newCompanyTitle, setNewCompanyTitle] = useState("");
  const [newCompanyDesc, setNewCompanyDesc] = useState("");
  const [newCompanyHref, setNewCompanyHref] = useState("");
  const [newCompanyBadge, setNewCompanyBadge] = useState("");

  async function loadLandingData() {
    try {
      setIsLoading(true);
      const res = await fetch("/api/landing");
      const json = await res.json();
      if (json.success && json.data) {
        setLandingData({
          ...DEFAULT_LANDING_DATA,
          ...json.data,
          tabletShowcase: {
            ...DEFAULT_TABLET_SHOWCASE_DATA,
            ...(json.data.tabletShowcase || {}),
            projects:
              json.data.tabletShowcase?.projects && json.data.tabletShowcase.projects.length > 0
                ? json.data.tabletShowcase.projects
                : DEFAULT_TABLET_SHOWCASE_DATA.projects,
          },
          navbar: {
            ...DEFAULT_NAVBAR_DATA,
            ...(json.data.navbar || {}),
            services: {
              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
              ...(json.data.navbar?.services || {}),
              featuredCard: {
                ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                ...(json.data.navbar?.services?.featuredCard || {}),
              },
            },
            industries: {
              ...DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
              ...(json.data.navbar?.industries || {}),
            },
          },
        });
      }
    } catch (err) {
      toast.error("Failed to load landing page configuration");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadLandingData();
  }, []);

  async function handleSaveLandingConfig() {
    setIsSaving(true);
    const toastId = toast.loading("Saving configuration to database...");

    try {
      const res = await fetch("/api/landing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(landingData),
      });

      const json = await res.json();
      if (json.success) {
        toast.success("Landing Page section updated successfully!", { id: toastId });
        try {
          const currentNavbar = landingData.navbar || DEFAULT_NAVBAR_DATA;
          localStorage.setItem("clickpoint_navbar_cache_v2", JSON.stringify(currentNavbar));
          const channel = new BroadcastChannel("clickpoint-navbar-sync");
          channel.postMessage(currentNavbar);
          channel.close();
          window.dispatchEvent(new CustomEvent("clickpoint-navbar-sync", { detail: currentNavbar }));
        } catch (e) {
          console.warn("Could not broadcast navbar update:", e);
        }

        try {
          const landingChannel = new BroadcastChannel("clickpoint-landing-sync");
          landingChannel.postMessage(landingData);
          landingChannel.close();
          window.dispatchEvent(new CustomEvent("clickpoint-landing-sync", { detail: landingData }));
        } catch (e) {
          console.warn("Could not broadcast landing update:", e);
        }
      } else {
        toast.error(json.error || "Failed to save configuration", { id: toastId });
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to save configuration", { id: toastId });
    } finally {
      setIsSaving(false);
    }
  }

  const navbarData = landingData.navbar || DEFAULT_NAVBAR_DATA;

  // Add new Company Dropdown Link
  function handleAddCompanyLink() {
    if (!newCompanyTitle || !newCompanyTitle.trim()) {
      toast.error("Please enter a Title for the link");
      return;
    }

    const title = newCompanyTitle.trim();
    const href = newCompanyHref.trim() || `/${title.toLowerCase().replace(/\s+/g, "-")}`;
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const currentLinks = navbarData.companyLinks || DEFAULT_COMPANY_NAV_LINKS;
    const newItem: CompanyNavItem = {
      id,
      title,
      desc: newCompanyDesc.trim() || "Milestones & details",
      href,
      badge: newCompanyBadge.trim() || undefined,
      order: currentLinks.length + 1,
    };

    setLandingData({
      ...landingData,
      navbar: {
        ...navbarData,
        companyLinks: [...currentLinks, newItem],
      },
    });

    setNewCompanyTitle("");
    setNewCompanyDesc("");
    setNewCompanyHref("");
    setNewCompanyBadge("");
    toast.success(`Added company dropdown link "${title}" -> ${href}`);
  }

  // Update Company Dropdown Link
  function handleUpdateCompanyLink(index: number, key: string, value: any) {
    const currentLinks = [...(navbarData.companyLinks || DEFAULT_COMPANY_NAV_LINKS)];
    currentLinks[index] = {
      ...currentLinks[index],
      [key]: value,
    };
    setLandingData({
      ...landingData,
      navbar: { ...navbarData, companyLinks: currentLinks },
    });
  }

  // Delete Company Dropdown Link
  function handleDeleteCompanyLink(index: number) {
    const currentLinks = [...(navbarData.companyLinks || DEFAULT_COMPANY_NAV_LINKS)];
    const removed = currentLinks[index];
    currentLinks.splice(index, 1);
    setLandingData({
      ...landingData,
      navbar: { ...navbarData, companyLinks: currentLinks },
    });
    toast.info(`Removed dropdown link "${removed.title}"`);
  }

  // Reorder Company Dropdown Link
  function handleMoveCompanyLink(index: number, direction: "up" | "down") {
    const currentLinks = [...(navbarData.companyLinks || DEFAULT_COMPANY_NAV_LINKS)];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= currentLinks.length) return;

    const temp = currentLinks[index];
    currentLinks[index] = currentLinks[targetIndex];
    currentLinks[targetIndex] = temp;

    setLandingData({
      ...landingData,
      navbar: { ...navbarData, companyLinks: currentLinks },
    });
  }

  // New Pillar Input State (Inside Hero Config)
  const [newPillarText, setNewPillarText] = useState("");

  // Hero Value Pillars CRUD Handlers
  function handleAddPillar() {
    if (!newPillarText || !newPillarText.trim()) {
      toast.error("Please enter pillar title text");
      return;
    }
    const currentPillars = landingData.hero?.pillars || DEFAULT_LANDING_DATA.hero.pillars;
    setLandingData({
      ...landingData,
      hero: {
        ...landingData.hero,
        pillars: [...currentPillars, newPillarText.trim()],
      },
    });
    setNewPillarText("");
    toast.success(`Added value pillar "${newPillarText.trim()}"`);
  }

  function handleUpdatePillar(index: number, value: string) {
    const currentPillars = [...(landingData.hero?.pillars || DEFAULT_LANDING_DATA.hero.pillars)];
    currentPillars[index] = value;
    setLandingData({
      ...landingData,
      hero: { ...landingData.hero, pillars: currentPillars },
    });
  }

  function handleDeletePillar(index: number) {
    const currentPillars = [...(landingData.hero?.pillars || DEFAULT_LANDING_DATA.hero.pillars)];
    const removed = currentPillars[index];
    currentPillars.splice(index, 1);
    setLandingData({
      ...landingData,
      hero: { ...landingData.hero, pillars: currentPillars },
    });
    toast.info(`Removed pillar "${removed}"`);
  }

  function handleMovePillar(index: number, direction: "up" | "down") {
    const currentPillars = [...(landingData.hero?.pillars || DEFAULT_LANDING_DATA.hero.pillars)];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentPillars.length) return;
    const temp = currentPillars[index];
    currentPillars[index] = currentPillars[targetIndex];
    currentPillars[targetIndex] = temp;
    setLandingData({
      ...landingData,
      hero: { ...landingData.hero, pillars: currentPillars },
    });
  }

  // Tablet Showcase (iPad Mockup) State & CRUD Handlers
  const tabletConfigData = landingData.tabletShowcase || DEFAULT_TABLET_SHOWCASE_DATA;
  const exploreMoreData = { ...DEFAULT_EXPLORE_MORE_BUTTON, ...(tabletConfigData.exploreMoreButton || {}) };
  const updateExploreMore = (patch: Partial<typeof exploreMoreData>) =>
    setLandingData({
      ...landingData,
      tabletShowcase: { ...tabletConfigData, exploreMoreButton: { ...exploreMoreData, ...patch } },
    });
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [showAddProjectForm, setShowAddProjectForm] = useState(false);
  const [projectFormName, setProjectFormName] = useState("");
  const [projectFormLiveUrl, setProjectFormLiveUrl] = useState("");
  const [projectFormDisplayUrl, setProjectFormDisplayUrl] = useState("");
  const [projectFormCategory, setProjectFormCategory] = useState("Web App");
  const [projectFormStatus, setProjectFormStatus] = useState<"live" | "demo" | "preview">("live");
  const [projectFormThumbnail, setProjectFormThumbnail] = useState("");
  const [projectFormMobileThumbnail, setProjectFormMobileThumbnail] = useState("");
  const [projectFormPreviewMode, setProjectFormPreviewMode] = useState<"auto" | "custom" | "none">("auto");

  // Saves ONLY the tablet showcase to the database right away (no need to hit the big Save button),
  // then tells open landing-page tabs to refresh instantly.
  async function persistTabletShowcase(nextTablet: TabletShowcaseConfig, successMessage?: string) {
    setLandingData((prev: any) => ({ ...prev, tabletShowcase: nextTablet }));
    const toastId = toast.loading("Saving to database...");
    try {
      const res = await fetch("/api/landing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tabletShowcase: nextTablet }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Save failed");
      toast.success(successMessage || "Saved & live on the website", { id: toastId });
      try {
        const ch = new BroadcastChannel("clickpoint-landing-sync");
        ch.postMessage({ tabletShowcase: nextTablet });
        ch.close();
        window.dispatchEvent(
          new CustomEvent("clickpoint-landing-sync", { detail: { tabletShowcase: nextTablet } })
        );
      } catch {}
    } catch (err: any) {
      toast.error(err.message || "Could not save project links", { id: toastId });
    }
  }

  // Server-side check of whether a URL can be framed inside the tablet
  async function checkEmbedStatus(url: string): Promise<{ status: "embeddable" | "blocked" | "unreachable"; reason?: string }> {
    try {
      const res = await fetch(`/api/embed-check?url=${encodeURIComponent(url)}`);
      const json = await res.json();
      if (json.embeddable) return { status: "embeddable" };
      if (json.reason === "unreachable" || json.reason === "timeout") return { status: "unreachable", reason: json.reason };
      return { status: "blocked", reason: json.reason };
    } catch {
      return { status: "unreachable" };
    }
  }

  // Re-check one project (chip click) and save the result
  const [checkingProjectIds, setCheckingProjectIds] = useState<string[]>([]);
  async function handleRecheckProject(id: string) {
    const list: ShowcaseProject[] = tabletConfigData.projects || DEFAULT_TABLET_SHOWCASE_DATA.projects;
    const target = list.find((p) => p.id === id);
    if (!target) return;
    setCheckingProjectIds((c) => [...c, id]);
    const result = await checkEmbedStatus(target.liveUrl);
    setCheckingProjectIds((c) => c.filter((x) => x !== id));
    await persistTabletShowcase(
      {
        ...tabletConfigData,
        projects: list.map((p) =>
          p.id === id ? { ...p, embedStatus: result.status, embedCheckedAt: new Date().toISOString() } : p
        ),
      } as TabletShowcaseConfig,
      result.status === "embeddable"
        ? "Site can be embedded live"
        : result.status === "blocked"
        ? "Site blocks embedding. The fallback preview will be shown"
        : "Site is unreachable right now"
    );
  }

  function handleOpenAddProject() {
    setEditingProjectId(null);
    setProjectFormName("");
    setProjectFormLiveUrl("");
    setProjectFormDisplayUrl("");
    setProjectFormCategory("Web App");
    setProjectFormStatus("live");
    setProjectFormThumbnail("");
    setProjectFormMobileThumbnail("");
    setProjectFormPreviewMode("auto");
    setShowAddProjectForm(true);
  }

  function handleOpenEditProject(project: ShowcaseProject) {
    setEditingProjectId(project.id);
    setProjectFormName(project.name);
    setProjectFormLiveUrl(project.liveUrl);
    setProjectFormDisplayUrl(project.displayUrl || project.liveUrl);
    setProjectFormCategory(project.category || "Web App");
    setProjectFormStatus(project.status || "live");
    setProjectFormThumbnail(project.thumbnailUrl || "");
    setProjectFormMobileThumbnail(project.mobileThumbnailUrl || "");
    setProjectFormPreviewMode(project.previewMode || (project.thumbnailUrl ? "custom" : "auto"));
    setShowAddProjectForm(true);
  }

  function handleCancelProjectForm() {
    setEditingProjectId(null);
    setShowAddProjectForm(false);
    setProjectFormName("");
    setProjectFormLiveUrl("");
    setProjectFormDisplayUrl("");
    setProjectFormThumbnail("");
    setProjectFormMobileThumbnail("");
    setProjectFormPreviewMode("auto");
  }

  async function handleSaveProjectForm() {
    if (!projectFormName.trim()) {
      toast.error("Please enter project name");
      return;
    }
    if (!projectFormLiveUrl.trim()) {
      toast.error("Please enter project live URL");
      return;
    }

    let formattedUrl = projectFormLiveUrl.trim();
    if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
      formattedUrl = "https://" + formattedUrl;
    }

    let display = projectFormDisplayUrl.trim();
    if (!display) {
      try {
        const urlObj = new URL(formattedUrl);
        display = urlObj.hostname.replace(/^www\./, "");
      } catch {
        display = formattedUrl;
      }
    }

    const currentProjects: ShowcaseProject[] = tabletConfigData.projects || DEFAULT_TABLET_SHOWCASE_DATA.projects;

    // Detect right now whether this site allows embedding, and save the answer with the project
    const embedToast = toast.loading("Checking if the site can be embedded...");
    const embed = await checkEmbedStatus(formattedUrl);
    toast.dismiss(embedToast);
    const embedFields = { embedStatus: embed.status, embedCheckedAt: new Date().toISOString() };
    if (embed.status === "blocked") {
      toast.info("This site blocks embedding, so visitors will see the fallback preview.");
    } else if (embed.status === "unreachable") {
      toast.warning("Could not reach this site. Fallback preview will be used if it stays offline.");
    }

    if (editingProjectId) {
      const updated = currentProjects.map((p) => {
        if (p.id === editingProjectId) {
          return {
            ...p,
            name: projectFormName.trim(),
            liveUrl: formattedUrl,
            displayUrl: display,
            category: projectFormCategory,
            status: projectFormStatus,
            thumbnailUrl: projectFormThumbnail.trim() || undefined,
            mobileThumbnailUrl: projectFormMobileThumbnail.trim() || undefined,
            previewMode: projectFormPreviewMode,
            ...embedFields,
          };
        }
        return p;
      });

      persistTabletShowcase({
          ...tabletConfigData,
          projects: updated,
      } as TabletShowcaseConfig);
    } else {
      const newId = projectFormName.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36);
      const newProj: ShowcaseProject = {
        id: newId,
        name: projectFormName.trim(),
        subtitle: projectFormCategory,
        description: `Live deployment of ${projectFormName.trim()}`,
        liveUrl: formattedUrl,
        displayUrl: display,
        category: projectFormCategory,
        status: projectFormStatus,
        thumbnailUrl: projectFormThumbnail.trim() || undefined,
        mobileThumbnailUrl: projectFormMobileThumbnail.trim() || undefined,
        previewMode: projectFormPreviewMode,
        ...embedFields,
        tags: [projectFormCategory],
      };

      persistTabletShowcase({
          ...tabletConfigData,
          projects: [...currentProjects, newProj],
      } as TabletShowcaseConfig);
    }

    handleCancelProjectForm();
  }

  function handleDeleteProject(id: string) {
    const currentProjects: ShowcaseProject[] = tabletConfigData.projects || DEFAULT_TABLET_SHOWCASE_DATA.projects;
    if (currentProjects.length <= 1) {
      toast.error("You must have at least one showcase project");
      return;
    }
    const filtered = currentProjects.filter((p) => p.id !== id);
    let defaultId = tabletConfigData.defaultProjectId;
    if (defaultId === id) {
      defaultId = filtered[0]?.id || "";
    }
    persistTabletShowcase({
        ...tabletConfigData,
        projects: filtered,
        defaultProjectId: defaultId,
      } as TabletShowcaseConfig);
  }

  function handleMoveProject(index: number, direction: "up" | "down") {
    const currentProjects: ShowcaseProject[] = [...(tabletConfigData.projects || DEFAULT_TABLET_SHOWCASE_DATA.projects)];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentProjects.length) return;
    const temp = currentProjects[index];
    currentProjects[index] = currentProjects[targetIndex];
    currentProjects[targetIndex] = temp;
    persistTabletShowcase({
        ...tabletConfigData,
        projects: currentProjects,
      } as TabletShowcaseConfig);
  }

  function handleSetDefaultProject(id: string) {
    persistTabletShowcase({
        ...tabletConfigData,
        defaultProjectId: id,
      } as TabletShowcaseConfig);
  }

  // Tech Stack & Categories Input State (Inside TechStack Config)
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newTechName, setNewTechName] = useState("");
  const [newTechCategory, setNewTechCategory] = useState("Web Development");
  const [newTechTagline, setNewTechTagline] = useState("");
  const [newTechIconUrl, setNewTechIconUrl] = useState("");

  // Tech Category CRUD Handlers
  function handleAddTechCategory() {
    if (!newCategoryName || !newCategoryName.trim()) {
      toast.error("Please enter a Category name");
      return;
    }
    const name = newCategoryName.trim();
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const currentCategories = landingData.techCategories || DEFAULT_TECH_CATEGORIES;
    setLandingData({
      ...landingData,
      techCategories: [...currentCategories, { id, name }],
    });
    setNewCategoryName("");
    toast.success(`Created tech category "${name}"`);
  }

  function handleDeleteTechCategory(id: string) {
    const currentCategories = [...(landingData.techCategories || DEFAULT_TECH_CATEGORIES)];
    const filtered = currentCategories.filter((c) => c.id !== id);
    setLandingData({
      ...landingData,
      techCategories: filtered,
    });
    toast.info("Deleted tech category");
  }

  // Tech Item CRUD Handlers
  function handleAddTechItem() {
    if (!newTechName || !newTechName.trim()) {
      toast.error("Please enter technology name");
      return;
    }
    const name = newTechName.trim();
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const currentItems = landingData.techItems || DEFAULT_TECH_ITEMS;

    const newItem = {
      id,
      name,
      category: newTechCategory,
      tagline: newTechTagline.trim() || `${name} Integration`,
      iconUrl: newTechIconUrl.trim(),
    };

    setLandingData({
      ...landingData,
      techItems: [newItem, ...currentItems],
    });

    setNewTechName("");
    setNewTechTagline("");
    setNewTechIconUrl("");
    toast.success(`Added technology "${name}" under ${newTechCategory}!`);
  }

  function handleUpdateTechItem(index: number, key: string, value: any) {
    const currentItems = [...(landingData.techItems || DEFAULT_TECH_ITEMS)];
    currentItems[index] = {
      ...currentItems[index],
      [key]: value,
    };
    setLandingData({
      ...landingData,
      techItems: currentItems,
    });
  }

  function handleDeleteTechItem(index: number) {
    const currentItems = [...(landingData.techItems || DEFAULT_TECH_ITEMS)];
    const removed = currentItems[index];
    currentItems.splice(index, 1);
    setLandingData({
      ...landingData,
      techItems: currentItems,
    });
    toast.info(`Removed "${removed.name}" from tech stack`);
  }

  function handleMoveTechItem(index: number, direction: "up" | "down") {
    const currentItems = [...(landingData.techItems || DEFAULT_TECH_ITEMS)];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentItems.length) return;
    const temp = currentItems[index];
    currentItems[index] = currentItems[targetIndex];
    currentItems[targetIndex] = temp;
    setLandingData({
      ...landingData,
      techItems: currentItems,
    });
  }

  // Stats & Key Metrics Input State (Inside Stats Config)
  const [newStatLabel, setNewStatLabel] = useState("");
  const [newStatValue, setNewStatValue] = useState("");
  const [newStatSuffix, setNewStatSuffix] = useState("+");

  // Stats Item CRUD Handlers
  function handleAddStatItem() {
    if (!newStatLabel || !newStatLabel.trim()) {
      toast.error("Please enter a stat label");
      return;
    }
    if (newStatValue === "" || isNaN(Number(newStatValue))) {
      toast.error("Please enter a valid numeric stat value");
      return;
    }
    const label = newStatLabel.trim();
    const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const currentStats = landingData.stats || DEFAULT_STATS_DATA;

    const newItem = {
      id,
      value: Number(newStatValue),
      suffix: newStatSuffix.trim(),
      label,
    };

    setLandingData({
      ...landingData,
      stats: [...currentStats, newItem],
    });

    setNewStatLabel("");
    setNewStatValue("");
    setNewStatSuffix("+");
    toast.success(`Added stat metric "${label}"`);
  }

  function handleUpdateStatItem(index: number, key: string, value: any) {
    const currentStats = [...(landingData.stats || DEFAULT_STATS_DATA)];
    currentStats[index] = {
      ...currentStats[index],
      [key]: key === "value" ? Number(value) || 0 : value,
    };
    setLandingData({
      ...landingData,
      stats: currentStats,
    });
  }

  function handleDeleteStatItem(index: number) {
    const currentStats = [...(landingData.stats || DEFAULT_STATS_DATA)];
    const removed = currentStats[index];
    currentStats.splice(index, 1);
    setLandingData({
      ...landingData,
      stats: currentStats,
    });
    toast.info(`Removed stat metric "${removed.label}"`);
  }

  function handleMoveStatItem(index: number, direction: "up" | "down") {
    const currentStats = [...(landingData.stats || DEFAULT_STATS_DATA)];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentStats.length) return;
    const temp = currentStats[index];
    currentStats[index] = currentStats[targetIndex];
    currentStats[targetIndex] = temp;
    setLandingData({
      ...landingData,
      stats: currentStats,
    });
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] p-8 space-y-3">
        <Loader2 className="h-8 w-8 text-violet-600 animate-spin" />
        <p className="text-sm font-semibold text-slate-500">Loading Landing Page database configuration...</p>
      </div>
    );
  }

  const currentSectionMeta =
    LANDING_SECTIONS_CATALOG.find((s) => s.id === activeSectionId) || LANDING_SECTIONS_CATALOG[0];

  // =========================================================================
  // VIEW MODE A: MASTER-DETAIL SELECTION WORKSPACE (2-COLUMN EDITABLE LAYOUT)
  // =========================================================================
  if (viewMode === "split") {
    const SectionIcon = currentSectionMeta.icon;

    return (
      <div className="w-full min-w-0 max-w-full space-y-4 text-slate-900 dark:text-white">
        {/* Responsive Grid: Left Section Selector + Right Active Editor */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Master Column: Section Selector */}
          <div className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-4">
            <SectionNavSidebar
              title="Landing Sections"
              sections={LANDING_SECTIONS_CATALOG}
              activeSectionId={activeSectionId}
              onSelectSection={(id) => setActiveSectionId(id)}
              accentColor="violet"
            />
          </div>

          {/* Right Detail Column: Active Section Editor Workspace */}
          <div className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-5">
            {/* TOP DEDICATED SECTION HEADER BAR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-5 rounded-2xl bg-white dark:bg-[#131927] border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("grid");
                    if (onCloseSection) onCloseSection();
                  }}
                  className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 text-xs font-bold shrink-0 cursor-pointer"
                  title="Back to All 12 Landing Sections Grid"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">Grid View</span>
                </button>

                <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block shrink-0" />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-black text-violet-600 dark:text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md border border-violet-500/20 shrink-0">
                      #{currentSectionMeta.number}
                    </span>
                    <SectionIcon className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0" />
                    <h2 className="text-xs sm:text-sm md:text-base font-extrabold text-slate-900 dark:text-white truncate">
                      {currentSectionMeta.title}
                    </h2>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate mt-0.5">
                    {currentSectionMeta.desc}
                  </p>
                </div>
              </div>

              {/* Right Actions: Segmented View Switcher & Save Section Config */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 justify-end w-full sm:w-auto">
                {/* Segmented View Switcher */}
                <div className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800/90 p-1 border border-slate-200/80 dark:border-slate-700/60 shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <Grid className="h-3.5 w-3.5" />
                    <span className="hidden xs:inline sm:inline">Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("split")}
                    className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-white dark:bg-[#131927] text-violet-600 dark:text-violet-400 shadow-xs cursor-pointer"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span className="hidden xs:inline sm:inline">Split</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveLandingConfig}
                  className="flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md shadow-violet-600/20 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : <Save className="h-4 w-4 shrink-0" />}
                  <span className="whitespace-nowrap">{isSaving ? "Saving..." : "Save Section"}</span>
                </button>
              </div>
            </div>

        {/* SECTION 01: HEADER NAVBAR & COMPANY DROPDOWNS CONFIGURATOR */}
        {activeSectionId === "navbar" && (
          <div className="space-y-6">
            {/* 01.A: BRAND LOGO & IDENTITY */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                  01.A
                </span>
                <h3 className="text-sm font-bold">Brand Logo & Identity</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Brand Name Text (Fallback if image logo is not displayed)
                  </label>
                  <input
                    type="text"
                    value={navbarData.logo?.brandName || ""}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        navbar: {
                          ...navbarData,
                          logo: { ...navbarData.logo, brandName: e.target.value },
                        },
                      })
                    }
                    placeholder="Click Point Innovations"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div className="md:col-span-2">
                  <FileUploadControl
                    label="Brand Logo Image (Cloudinary Supported)"
                    value={navbarData.logo?.logoUrl || ""}
                    placeholder="e.g. /images/clickpointfinal.png or Cloudinary URL"
                    helperText="Recommended height: 36px to 42px PNG/SVG transparent logo"
                    onChange={(val) =>
                      setLandingData({
                        ...landingData,
                        navbar: {
                          ...navbarData,
                          logo: { ...navbarData.logo, logoUrl: val },
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* 01.B: DYNAMIC NAVIGATION MENU TITLES & DIRECT ROUTES */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                    01.B
                  </span>
                  <h3 className="text-sm font-bold">Dynamic Navigation Menu Titles & Direct Routes</h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">Desktop & Mobile Navigation</span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize titles and navigation links for top navbar menus. Live updates immediately propagate across the site.
              </p>

              {/* Mega Menu / Dropdown Titles */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Dropdown Menu Header Titles
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Services Mega Menu Title
                    </label>
                    <input
                      type="text"
                      value={navbarData.menuTitles?.services || "Services"}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            menuTitles: {
                              ...DEFAULT_NAVBAR_DATA.menuTitles,
                              ...navbarData.menuTitles,
                              services: e.target.value,
                            },
                          },
                        })
                      }
                      placeholder="Services"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs text-slate-900 dark:text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Industries Dropdown Title
                    </label>
                    <input
                      type="text"
                      value={navbarData.menuTitles?.industries || "Industries"}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            menuTitles: {
                              ...DEFAULT_NAVBAR_DATA.menuTitles,
                              ...navbarData.menuTitles,
                              industries: e.target.value,
                            },
                          },
                        })
                      }
                      placeholder="Industries"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs text-slate-900 dark:text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Company Dropdown Title
                    </label>
                    <input
                      type="text"
                      value={navbarData.menuTitles?.company || "Company"}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            menuTitles: {
                              ...DEFAULT_NAVBAR_DATA.menuTitles,
                              ...navbarData.menuTitles,
                              company: e.target.value,
                            },
                          },
                        })
                      }
                      placeholder="Company"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs text-slate-900 dark:text-white font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Standalone Direct Navigation Links */}
              <div className="p-4 rounded-xl bg-violet-50/50 dark:bg-violet-950/20 border border-violet-100 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                  Standalone Direct Navigation Links
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Journey Link */}
                  <div className="p-3 rounded-lg bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Milestone className="h-3.5 w-3.5 text-violet-600" />
                      Our Journey Nav Item
                    </span>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase">Label Title</label>
                      <input
                        type="text"
                        value={navbarData.menuTitles?.journey || "Our Journey"}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            navbar: {
                              ...navbarData,
                              menuTitles: {
                                ...DEFAULT_NAVBAR_DATA.menuTitles,
                                ...navbarData.menuTitles,
                                journey: e.target.value,
                              },
                            },
                          })
                        }
                        placeholder="Our Journey"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase">Destination URL Route</label>
                      <input
                        type="text"
                        value={navbarData.journeyLink || "/events"}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            navbar: {
                              ...navbarData,
                              journeyLink: e.target.value,
                            },
                          })
                        }
                        placeholder="/events"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                      />
                    </div>
                  </div>

                  {/* Contact Link */}
                  <div className="p-3 rounded-lg bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 space-y-2">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <ExternalLink className="h-3.5 w-3.5 text-violet-600" />
                      Contact Nav Item
                    </span>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase">Label Title</label>
                      <input
                        type="text"
                        value={navbarData.menuTitles?.contact || "Contact"}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            navbar: {
                              ...navbarData,
                              menuTitles: {
                                ...DEFAULT_NAVBAR_DATA.menuTitles,
                                ...navbarData.menuTitles,
                                contact: e.target.value,
                              },
                            },
                          })
                        }
                        placeholder="Contact"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-white font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase">Destination URL Route</label>
                      <input
                        type="text"
                        value={navbarData.contactLink || "/contact"}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            navbar: {
                              ...navbarData,
                              contactLink: e.target.value,
                            },
                          })
                        }
                        placeholder="/contact"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>


            {/* COMPANY DROPDOWN LINKS & REDIRECT TARGET URLS */}
            <div className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-gradient-to-b from-white via-violet-50/20 to-white dark:from-[#131927] dark:to-[#131927] p-6 space-y-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-violet-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                      01.C
                    </span>
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <LinkIcon className="h-4 w-4 text-violet-600 shrink-0" />
                      Company Dropdown Links & Redirect Target URLs ({(navbarData.companyLinks || DEFAULT_COMPANY_NAV_LINKS).length} Items)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Configure items displayed inside the <strong>Company Dropdown Menu</strong> (`/about`, `/journey`, `/careers`, `/case-studies`, `/testimonials`, `/blog`, `/faqs`, `/contact`).
                  </p>
                </div>
              </div>

              {/* Add New Link Box */}
              <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-200 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold text-violet-700 dark:text-violet-300">Add New Company Dropdown Link</p>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Title (e.g. Press Release)..."
                    value={newCompanyTitle}
                    onChange={(e) => setNewCompanyTitle(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs text-slate-900 dark:text-white font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Description (e.g. Media kit)..."
                    value={newCompanyDesc}
                    onChange={(e) => setNewCompanyDesc(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs text-slate-900 dark:text-white font-medium"
                  />
                  <input
                    type="text"
                    placeholder="Redirect URL (e.g. /press)..."
                    value={newCompanyHref}
                    onChange={(e) => setNewCompanyHref(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Badge (e.g. New)..."
                      value={newCompanyBadge}
                      onChange={(e) => setNewCompanyBadge(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs text-slate-900 dark:text-white font-bold"
                    />
                    <button
                      type="button"
                      onClick={handleAddCompanyLink}
                      className="px-4 py-1.5 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* LIST OF COMPANY DROPDOWN LINKS */}
              <div className="space-y-3">
                {(navbarData.companyLinks || DEFAULT_COMPANY_NAV_LINKS).map((item: CompanyNavItem, idx: number) => (
                  <div
                    key={item.id || idx}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 shadow-2xs group"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <span className="font-mono text-xs font-bold text-slate-400 w-6 shrink-0">
                        0{idx + 1}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Link Title</label>
                          <input
                            type="text"
                            value={item.title || ""}
                            onChange={(e) => handleUpdateCompanyLink(idx, "title", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-slate-900 dark:text-white font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Subtitle Description</label>
                          <input
                            type="text"
                            value={item.desc || ""}
                            onChange={(e) => handleUpdateCompanyLink(idx, "desc", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-slate-700 dark:text-slate-300 font-medium"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Redirect Target URL Route</label>
                          <input
                            type="text"
                            value={item.href || ""}
                            onChange={(e) => handleUpdateCompanyLink(idx, "href", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveCompanyLink(idx, "up")}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-600 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={idx === (navbarData.companyLinks || DEFAULT_COMPANY_NAV_LINKS).length - 1}
                        onClick={() => handleMoveCompanyLink(idx, "down")}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-600 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCompanyLink(idx)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 transition-colors cursor-pointer ml-1"
                        title="Delete Link"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 01.D: NAVBAR ACTION CTA BUTTON SETTINGS */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                    01.D
                  </span>
                  <h3 className="text-sm font-bold">Navbar Right Action Button (CTA)</h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">Desktop & Mobile Action</span>
              </div>

              <div className="space-y-4">
                {/* CTA Button Label */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    CTA Button Label Text
                  </label>
                  <input
                    type="text"
                    value={navbarData.cta?.buttonText || "Quick Enquiry"}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        navbar: {
                          ...navbarData,
                          cta: {
                            ...DEFAULT_NAVBAR_DATA.cta,
                            ...navbarData.cta,
                            buttonText: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder="Quick Enquiry"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-extrabold"
                  />
                </div>

                {/* Click Action Mode Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Button Click Action Mode
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            cta: {
                              ...DEFAULT_NAVBAR_DATA.cta,
                              ...navbarData.cta,
                              openModalOnClick: true,
                            },
                          },
                        })
                      }
                      className={cn(
                        "flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer",
                        navbarData.cta?.openModalOnClick !== false
                          ? "border-violet-600 bg-violet-50/80 dark:bg-violet-950/40 text-violet-900 dark:text-violet-200 ring-2 ring-violet-600/30"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                      )}
                    >
                      <div
                        className={cn(
                          "h-5 w-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                          navbarData.cta?.openModalOnClick !== false
                            ? "border-violet-600 bg-violet-600 text-white"
                            : "border-slate-300 dark:border-slate-700"
                        )}
                      >
                        {navbarData.cta?.openModalOnClick !== false && (
                          <div className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          Open Quick Enquiry Modal
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Pops up the interactive Quick Enquiry form modal directly on screen without leaving the page.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            cta: {
                              ...DEFAULT_NAVBAR_DATA.cta,
                              ...navbarData.cta,
                              openModalOnClick: false,
                            },
                          },
                        })
                      }
                      className={cn(
                        "flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer",
                        navbarData.cta?.openModalOnClick === false
                          ? "border-violet-600 bg-violet-50/80 dark:bg-violet-950/40 text-violet-900 dark:text-violet-200 ring-2 ring-violet-600/30"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                      )}
                    >
                      <div
                        className={cn(
                          "h-5 w-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                          navbarData.cta?.openModalOnClick === false
                            ? "border-violet-600 bg-violet-600 text-white"
                            : "border-slate-300 dark:border-slate-700"
                        )}
                      >
                        {navbarData.cta?.openModalOnClick === false && (
                          <div className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          Navigate to URL / Route
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Redirects user to a specific internal route (e.g. <code>/contact</code>) or external link.
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Target URL & Quick Presets */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Destination Target URL Route
                    </label>
                    <input
                      type="text"
                      value={navbarData.cta?.buttonLink || "/contact"}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            cta: {
                              ...DEFAULT_NAVBAR_DATA.cta,
                              ...navbarData.cta,
                              buttonLink: e.target.value,
                            },
                          },
                        })
                      }
                      placeholder="/contact or https://calendly.com/your-team"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                    />
                  </div>

                  {/* Preset chips */}
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                      Quick Preset Destination URLs:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "/contact",
                        "/services",
                        "/portfolio",
                        "/about",
                        "/careers",
                        "/events",
                        "/case-studies",
                        "/pricing",
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setLandingData({
                              ...landingData,
                              navbar: {
                                ...navbarData,
                                cta: {
                                  ...DEFAULT_NAVBAR_DATA.cta,
                                  ...navbarData.cta,
                                  buttonLink: preset,
                                },
                              },
                            })
                          }
                          className={cn(
                            "px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-colors cursor-pointer",
                            navbarData.cta?.buttonLink === preset
                              ? "bg-violet-600 text-white font-bold"
                              : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-violet-50 dark:hover:bg-slate-700"
                          )}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Open in New Tab Toggle */}
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(navbarData.cta?.openInNewTab)}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            navbar: {
                              ...navbarData,
                              cta: {
                                ...DEFAULT_NAVBAR_DATA.cta,
                                ...navbarData.cta,
                                openInNewTab: e.target.checked,
                              },
                            },
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                      />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Open in New Browser Tab (<code>target=&quot;_blank&quot;</code>)
                      </span>
                    </label>
                  </div>
                </div>

                {/* Status indicator banner */}
                <div
                  className={cn(
                    "p-3 rounded-xl border flex items-center gap-2.5 text-xs",
                    navbarData.cta?.openModalOnClick !== false
                      ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
                      : "bg-blue-50/60 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/60 text-blue-800 dark:text-blue-300"
                  )}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <div>
                    {navbarData.cta?.openModalOnClick !== false ? (
                      <span>
                        <strong>Modal Mode Active:</strong> Clicking &ldquo;{navbarData.cta?.buttonText || "Quick Enquiry"}&rdquo; on desktop or mobile triggers the Quick Enquiry interactive modal dialog.
                      </span>
                    ) : (
                      <span>
                        <strong>Direct Navigation Active:</strong> Clicking &ldquo;{navbarData.cta?.buttonText || "Quick Enquiry"}&rdquo; on desktop or mobile will navigate to <code>{navbarData.cta?.buttonLink || "/contact"}</code> {navbarData.cta?.openInNewTab ? "(in a new browser tab)" : "(in the same window)"}.
                      </span>
                    )}
                  </div>

                </div>
              </div>
            </div>

            {/* 01.E: SERVICES MEGA MENU SHOWCASE & AI SPRINT CARD */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                    01.E
                  </span>
                  <h3 className="text-sm font-bold">Services Mega Menu & AI Sprint Featured Card</h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">
                  Header Navigation Dropdown
                </span>
              </div>

              {/* Sub-section 1: Featured Services Checkbox Selector */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                      <Boxes className="h-4 w-4" />
                      Showcase Services in Navbar (Max 6 to Fit Dropdown)
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Select up to 6 services to fit the 2-column × 3-row mega menu layout cleanly. If none are selected, the first 6 services are displayed by default.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const top6Ids = availableServices.slice(0, 6).map((s) => s.id);
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              selectedServiceIds: top6Ids,
                            },
                          },
                        });
                        toast.success("Selected first 6 services for navbar dropdown");
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Select Top 6
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              selectedServiceIds: [],
                            },
                          },
                        });
                        toast.info("Cleared services selection (will default to top 6)");
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                  <span>Currently Selected:</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                      (navbarData.services?.selectedServiceIds || []).length === 6
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-300/60 dark:border-emerald-800"
                        : (navbarData.services?.selectedServiceIds || []).length > 0
                        ? "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400 border border-violet-300/60 dark:border-violet-800"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {(navbarData.services?.selectedServiceIds || []).length} / 6{" "}
                    {(navbarData.services?.selectedServiceIds || []).length === 6
                      ? "(Max Limit Reached)"
                      : "Selected"}
                  </span>
                  {(navbarData.services?.selectedServiceIds || []).length === 0 && (
                    <span className="text-slate-400 font-normal">
                      (Defaulting to top 6 services in dropdown)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
                  {availableServices.map((srv) => {
                    const selectedIds: string[] = navbarData.services?.selectedServiceIds || [];
                    const isChecked = selectedIds.includes(srv.id);
                    const isLimitReached = !isChecked && selectedIds.length >= 6;

                    return (
                      <label
                        key={srv.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                          isLimitReached
                            ? "opacity-50 cursor-not-allowed border-slate-200 dark:border-slate-800/60 bg-slate-100/40 dark:bg-[#0b0f19]/40"
                            : isChecked
                            ? "border-violet-500/60 bg-violet-50/50 dark:bg-violet-950/20 cursor-pointer"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0f19] cursor-pointer hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                        title={
                          isLimitReached
                            ? "Maximum 6 services already selected. Uncheck another service first to select this."
                            : undefined
                        }
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isLimitReached}
                          onChange={(e) => {
                            if (e.target.checked) {
                              if (selectedIds.length >= 6) {
                                toast.info("Maximum 6 services allowed in the navbar dropdown to preserve the layout.");
                                return;
                              }
                              const nextIds = [...selectedIds, srv.id];
                              setLandingData({
                                ...landingData,
                                navbar: {
                                  ...navbarData,
                                  services: {
                                    ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                                    ...(navbarData.services || {}),
                                    selectedServiceIds: nextIds,
                                  },
                                },
                              });
                            } else {
                              const nextIds = selectedIds.filter((id) => id !== srv.id);
                              setLandingData({
                                ...landingData,
                                navbar: {
                                  ...navbarData,
                                  services: {
                                    ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                                    ...(navbarData.services || {}),
                                    selectedServiceIds: nextIds,
                                  },
                                },
                              });
                            }
                          }}
                          className={`mt-0.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500 shrink-0 ${
                            isLimitReached ? "cursor-not-allowed opacity-50" : ""
                          }`}
                        />
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <div className="h-8 w-8 rounded-lg bg-violet-100/80 dark:bg-slate-800 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 border border-violet-200/60 dark:border-slate-700 mt-0.5">
                            <ServiceIcon
                              icon={srv.icon}
                              iconName={srv.iconName}
                              serviceId={srv.id}
                              className="h-4 w-4"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-violet-100 dark:bg-slate-800 text-violet-600 dark:text-violet-300 mb-1">
                              {srv.badge || srv.heroBadge || srv.subtitle || srv.category || "Capability"}
                            </span>
                            <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                              {srv.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                              {srv.desc || srv.description || srv.subtitle}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Sub-section 2: Dynamic Featured AI Card Editor */}
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Featured Right Card Configuration (e.g. AI Acceleration Sprint)
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Card Pill Badge
                    </label>
                    <input
                      type="text"
                      value={navbarData.services?.featuredCard?.badge ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.badge}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              featuredCard: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                ...(navbarData.services?.featuredCard || {}),
                                badge: e.target.value,
                              },
                            },
                          },
                        })
                      }
                      placeholder="AI ACCELERATION SPRINT"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Headline Title
                    </label>
                    <input
                      type="text"
                      value={navbarData.services?.featuredCard?.title ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.title}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              featuredCard: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                ...(navbarData.services?.featuredCard || {}),
                                title: e.target.value,
                              },
                            },
                          },
                        })
                      }
                      placeholder="Enterprise AI Copilot & Autonomous Pods"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Card Subtitle / Description
                    </label>
                    <textarea
                      rows={2}
                      value={navbarData.services?.featuredCard?.description ?? navbarData.services?.featuredCard?.subtitle ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.description}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              featuredCard: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                ...(navbarData.services?.featuredCard || {}),
                                subtitle: e.target.value,
                                description: e.target.value,
                              },
                            },
                          },
                        })
                      }
                      placeholder="Dedicated senior engineering pods building production LLM apps..."
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] p-3 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Bullet Points */}
                  <div className="md:col-span-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Checklist Bullet Points
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const currentBullets = navbarData.services?.featuredCard?.bullets ?? navbarData.services?.featuredCard?.highlights ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.bullets ?? [];
                          setLandingData({
                            ...landingData,
                            navbar: {
                              ...navbarData,
                              services: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                                ...(navbarData.services || {}),
                                featuredCard: {
                                  ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                  ...(navbarData.services?.featuredCard || {}),
                                  bullets: [...currentBullets, "New bullet point"],
                                  highlights: [...currentBullets, "New bullet point"],
                                },
                              },
                            },
                          });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Add Bullet Point
                      </button>
                    </div>

                    {(navbarData.services?.featuredCard?.bullets ?? navbarData.services?.featuredCard?.highlights ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.bullets ?? []).map((bullet: string, bIdx: number) => (
                      <div key={bIdx} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <input
                          type="text"
                          value={bullet}
                          onChange={(e) => {
                            const currentBullets = [...(navbarData.services?.featuredCard?.bullets ?? navbarData.services?.featuredCard?.highlights ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.bullets ?? [])];
                            currentBullets[bIdx] = e.target.value;
                            setLandingData({
                              ...landingData,
                              navbar: {
                                ...navbarData,
                                services: {
                                  ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                                  ...(navbarData.services || {}),
                                  featuredCard: {
                                    ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                    ...(navbarData.services?.featuredCard || {}),
                                    bullets: currentBullets,
                                    highlights: currentBullets,
                                  },
                                },
                              },
                            });
                          }}
                          className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const currentBullets = [...(navbarData.services?.featuredCard?.bullets ?? navbarData.services?.featuredCard?.highlights ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.bullets ?? [])];
                            currentBullets.splice(bIdx, 1);
                            setLandingData({
                              ...landingData,
                              navbar: {
                                ...navbarData,
                                services: {
                                  ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                                  ...(navbarData.services || {}),
                                  featuredCard: {
                                    ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                    ...(navbarData.services?.featuredCard || {}),
                                    bullets: currentBullets,
                                    highlights: currentBullets,
                                  },
                                },
                              },
                            });
                          }}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Primary Action Button */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Primary Button Text
                    </label>
                    <input
                      type="text"
                      value={navbarData.services?.featuredCard?.primaryBtnText ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.primaryBtnText}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              featuredCard: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                ...(navbarData.services?.featuredCard || {}),
                                primaryBtnText: e.target.value,
                              },
                            },
                          },
                        })
                      }
                      placeholder="Schedule Consultation"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Primary Button Action Type
                    </label>
                    <select
                      value={navbarData.services?.featuredCard?.primaryBtnAction ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.primaryBtnAction ?? "modal"}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              featuredCard: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                ...(navbarData.services?.featuredCard || {}),
                                primaryBtnAction: e.target.value as "modal" | "link",
                              },
                            },
                          },
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                    >
                      <option value="modal">Open Quick Enquiry Modal</option>
                      <option value="link">Direct URL Navigation</option>
                    </select>
                  </div>

                  {navbarData.services?.featuredCard?.primaryBtnAction === "link" && (
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Primary Button Destination Link
                      </label>
                      <input
                        type="text"
                        value={navbarData.services?.featuredCard?.primaryBtnLink ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.primaryBtnLink}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            navbar: {
                              ...navbarData,
                              services: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                                ...(navbarData.services || {}),
                                featuredCard: {
                                  ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                  ...(navbarData.services?.featuredCard || {}),
                                  primaryBtnLink: e.target.value,
                                },
                              },
                            },
                          })
                        }
                        placeholder="/contact"
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-mono text-violet-600 dark:text-violet-400"
                      />
                    </div>
                  )}

                  {/* Secondary Link */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Secondary Link Text
                    </label>
                    <input
                      type="text"
                      value={navbarData.services?.featuredCard?.secondaryLinkText ?? navbarData.services?.featuredCard?.secondaryBtnText ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.secondaryLinkText}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              featuredCard: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                ...(navbarData.services?.featuredCard || {}),
                                secondaryLinkText: e.target.value,
                                secondaryBtnText: e.target.value,
                              },
                            },
                          },
                        })
                      }
                      placeholder="Explore All Services →"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Secondary Link Destination URL
                    </label>
                    <input
                      type="text"
                      value={navbarData.services?.featuredCard?.secondaryLinkHref ?? navbarData.services?.featuredCard?.secondaryBtnLink ?? DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard.secondaryLinkHref}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            services: {
                              ...DEFAULT_NAVBAR_SERVICES_CONFIG,
                              ...(navbarData.services || {}),
                              featuredCard: {
                                ...DEFAULT_NAVBAR_SERVICES_CONFIG.featuredCard,
                                ...(navbarData.services?.featuredCard || {}),
                                secondaryLinkHref: e.target.value,
                                secondaryBtnLink: e.target.value,
                              },
                            },
                          },
                        })
                      }
                      placeholder="/services"
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-mono text-violet-600 dark:text-violet-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 01.F: PORTFOLIO / INDUSTRIES SHOWCASE & SUBHEADER */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                    01.F
                  </span>
                  <h3 className="text-sm font-bold">Portfolio / Industries Mega Menu Showcase</h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-400">
                  Header Navigation Dropdown
                </span>
              </div>

              {/* Subheader Configuration */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Dropdown Subheader Title
                  </label>
                  <input
                    type="text"
                    value={navbarData.industries?.subheaderTitle ?? DEFAULT_NAVBAR_INDUSTRIES_CONFIG.subheaderTitle}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        navbar: {
                          ...navbarData,
                          industries: {
                            ...DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
                            ...(navbarData.industries || {}),
                            subheaderTitle: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder="PROVEN INDUSTRY PORTFOLIO & SECTOR EXPERTISE"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Subheader Right Action Text
                  </label>
                  <input
                    type="text"
                    value={navbarData.industries?.subheaderLinkText ?? DEFAULT_NAVBAR_INDUSTRIES_CONFIG.subheaderLinkText}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        navbar: {
                          ...navbarData,
                          industries: {
                            ...DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
                            ...(navbarData.industries || {}),
                            subheaderLinkText: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder="View All Case Studies"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Subheader Action Link
                  </label>
                  <input
                    type="text"
                    value={navbarData.industries?.subheaderLinkHref ?? DEFAULT_NAVBAR_INDUSTRIES_CONFIG.subheaderLinkHref}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        navbar: {
                          ...navbarData,
                          industries: {
                            ...DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
                            ...(navbarData.industries || {}),
                            subheaderLinkHref: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder="/case-studies"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-mono text-violet-600 dark:text-violet-400"
                  />
                </div>
              </div>

              {/* Showcase Industries Checkbox List */}
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                      <Building className="h-4 w-4" />
                      Showcase Industries in Navbar (Max 6 to Fit Dropdown)
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Select up to 6 industries to fit the 3-column × 2-row mega menu layout cleanly. If none are selected, the first 6 industries are displayed by default.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const top6Ids = availableIndustries.slice(0, 6).map((ind) => ind.id);
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            industries: {
                              ...DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
                              ...(navbarData.industries || {}),
                              selectedIndustryIds: top6Ids,
                            },
                          },
                        });
                        toast.success("Selected first 6 industries for navbar dropdown");
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Select Top 6
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLandingData({
                          ...landingData,
                          navbar: {
                            ...navbarData,
                            industries: {
                              ...DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
                              ...(navbarData.industries || {}),
                              selectedIndustryIds: [],
                            },
                          },
                        });
                        toast.info("Cleared industries selection (will default to top 6)");
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                  <span>Currently Selected:</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                      (navbarData.industries?.selectedIndustryIds || []).length === 6
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-300/60 dark:border-emerald-800"
                        : (navbarData.industries?.selectedIndustryIds || []).length > 0
                        ? "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400 border border-violet-300/60 dark:border-violet-800"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {(navbarData.industries?.selectedIndustryIds || []).length} / 6{" "}
                    {(navbarData.industries?.selectedIndustryIds || []).length === 6
                      ? "(Max Limit Reached)"
                      : "Selected"}
                  </span>
                  {(navbarData.industries?.selectedIndustryIds || []).length === 0 && (
                    <span className="text-slate-400 font-normal">
                      (Defaulting to top 6 industries in dropdown)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-1">
                  {availableIndustries.map((ind) => {
                    const selectedIds: string[] = navbarData.industries?.selectedIndustryIds || [];
                    const isChecked = selectedIds.includes(ind.id);
                    const isLimitReached = !isChecked && selectedIds.length >= 6;

                    return (
                      <label
                        key={ind.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                          isLimitReached
                            ? "opacity-50 cursor-not-allowed border-slate-200 dark:border-slate-800/60 bg-slate-100/40 dark:bg-[#0b0f19]/40"
                            : isChecked
                            ? "border-violet-500/60 bg-violet-50/50 dark:bg-violet-950/20 cursor-pointer"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0f19] cursor-pointer hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                        title={
                          isLimitReached
                            ? "Maximum 6 industries already selected. Uncheck another industry first to select this."
                            : undefined
                        }
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isLimitReached}
                          onChange={(e) => {
                            if (e.target.checked) {
                              if (selectedIds.length >= 6) {
                                toast.info("Maximum 6 industries allowed in the navbar dropdown to preserve the layout.");
                                return;
                              }
                              const nextIds = [...selectedIds, ind.id];
                              setLandingData({
                                ...landingData,
                                navbar: {
                                  ...navbarData,
                                  industries: {
                                    ...DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
                                    ...(navbarData.industries || {}),
                                    selectedIndustryIds: nextIds,
                                  },
                                },
                              });
                            } else {
                              const nextIds = selectedIds.filter((id) => id !== ind.id);
                              setLandingData({
                                ...landingData,
                                navbar: {
                                  ...navbarData,
                                  industries: {
                                    ...DEFAULT_NAVBAR_INDUSTRIES_CONFIG,
                                    ...(navbarData.industries || {}),
                                    selectedIndustryIds: nextIds,
                                  },
                                },
                              });
                            }
                          }}
                          className={`mt-0.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500 shrink-0 ${
                            isLimitReached ? "cursor-not-allowed opacity-50" : ""
                          }`}
                        />
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <div className="h-8 w-8 rounded-lg bg-violet-100/80 dark:bg-slate-800 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 border border-violet-200/60 dark:border-slate-700 mt-0.5">
                            <IndustryIcon
                              icon={ind.icon}
                              iconName={ind.iconName}
                              industryId={ind.id}
                              className="h-4 w-4"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="inline-block px-1.5 py-0.5 text-[10px] font-bold rounded bg-violet-100 dark:bg-slate-800 text-violet-600 dark:text-violet-300 mb-0.5">
                              {ind.badge || "Domain"}
                            </span>
                            <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                              {ind.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                              {ind.desc || ind.description || ind.subtitle}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* SECTION 02: HERO SECTION CONTENT */}
        {activeSectionId === "hero" && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                02
              </span>
              <h3 className="text-sm font-bold">Hero Section Copy & Action Buttons</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Top Pill Badge Main Text
                </label>
                <input
                  type="text"
                  value={landingData.hero?.badge || ""}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, badge: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Top Pill Badge Subtext
                </label>
                <input
                  type="text"
                  value={landingData.hero?.badgeSubtext || ""}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, badgeSubtext: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Hero Title (Prefix)
                </label>
                <input
                  type="text"
                  value={landingData.hero?.title || ""}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, title: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Hero Title Highlight (Orange/Gradient Text)
                </label>
                <input
                  type="text"
                  value={landingData.hero?.titleHighlight || ""}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, titleHighlight: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-amber-500 font-extrabold"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Hero Subtitle / Description Paragraph
                </label>
                <textarea
                  rows={3}
                  value={landingData.hero?.subtitle || ""}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, subtitle: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] p-3 text-xs text-slate-900 dark:text-white font-medium"
                />
              </div>

              {/* HERO VALUE PILLARS CONFIGURATOR (FULL CRUD: ADD, EDIT, DELETE, REORDER) */}
              <div className="md:col-span-2 p-4 rounded-xl bg-violet-500/10 border border-violet-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-violet-600" />
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                      Hero Key Value Pillars (Checkmark Badges)
                    </h4>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500">
                    {(landingData.hero?.pillars || DEFAULT_LANDING_DATA.hero.pillars).length} Pillars Active
                  </span>
                </div>

                {/* Add New Pillar Input Bar */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Enter new value pillar (e.g. SOC2 Type II Certified)..."
                    value={newPillarText}
                    onChange={(e) => setNewPillarText(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddPillar}
                    className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Pillar</span>
                  </button>
                </div>

                {/* List of Hero Value Pillars with Edit, Move, Delete */}
                <div className="space-y-2">
                  {(landingData.hero?.pillars || DEFAULT_LANDING_DATA.hero.pillars).map((pillar: string, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <input
                          type="text"
                          value={pillar}
                          onChange={(e) => handleUpdatePillar(idx, e.target.value)}
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-bold text-slate-900 dark:text-white"
                        />
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMovePillar(idx, "up")}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-600 disabled:opacity-30 cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === (landingData.hero?.pillars || DEFAULT_LANDING_DATA.hero.pillars).length - 1}
                          onClick={() => handleMovePillar(idx, "down")}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-600 disabled:opacity-30 cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePillar(idx)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 cursor-pointer ml-1"
                          title="Delete Pillar"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={landingData.hero?.primaryCtaText || ""}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, primaryCtaText: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Primary Button Redirect URL Link
                </label>
                <input
                  type="text"
                  value={landingData.hero?.primaryCtaLink || "/contact"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, primaryCtaLink: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Secondary Button Text
                </label>
                <input
                  type="text"
                  value={landingData.hero?.secondaryCtaText || ""}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, secondaryCtaText: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Secondary Button Redirect URL Link
                </label>
                <input
                  type="text"
                  value={landingData.hero?.secondaryCtaLink || "/case-studies"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, secondaryCtaLink: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                />
              </div>

              {/* ESTIMATOR WIDGET CONTROLS */}
              <div className="md:col-span-2 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-violet-600" />
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Instant Development Estimator Configurator
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Estimator Box Header Title
                    </label>
                    <input
                      type="text"
                      value={landingData.hero?.estimatorTitle || "Instant Development Estimator"}
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          hero: { ...landingData.hero, estimatorTitle: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Option 1 (MVP) Title & Weeks
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Title..."
                        value={landingData.hero?.estimatorMvpTitle || "AI MVP / Prototype"}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            hero: { ...landingData.hero, estimatorMvpTitle: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs font-bold"
                      />
                      <input
                        type="number"
                        placeholder="Wks"
                        value={landingData.hero?.estimatorMvpWeeks || 3}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            hero: { ...landingData.hero, estimatorMvpWeeks: Number(e.target.value) },
                          })
                        }
                        className="w-16 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-2 py-1.5 text-xs font-bold font-mono text-center"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Option 2 (Enterprise) Title & Weeks
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Title..."
                        value={landingData.hero?.estimatorScaleTitle || "Full Enterprise Product"}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            hero: { ...landingData.hero, estimatorScaleTitle: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs font-bold"
                      />
                      <input
                        type="number"
                        placeholder="Wks"
                        value={landingData.hero?.estimatorScaleWeeks || 8}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            hero: { ...landingData.hero, estimatorScaleWeeks: Number(e.target.value) },
                          })
                        }
                        className="w-16 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-2 py-1.5 text-xs font-bold font-mono text-center"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* HERO RIGHT SHOWCASE MEDIA & CLOUDINARY UPLOAD */}
              <div className="md:col-span-2 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-violet-600" />
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Hero Right Media Showcase & Image Configurator
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Top-Left Badge Label
                    </label>
                    <input
                      type="text"
                      value={landingData.hero?.showcaseBadgeTopLeftLabel || "System SLA"}
                      placeholder="e.g. System SLA"
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          hero: { ...landingData.hero, showcaseBadgeTopLeftLabel: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Top-Left Badge Value
                    </label>
                    <input
                      type="text"
                      value={landingData.hero?.showcaseBadgeTopLeft || "99.9% Uptime"}
                      placeholder="e.g. 99.9% Uptime"
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          hero: { ...landingData.hero, showcaseBadgeTopLeft: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Top-Left Badge Icon
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white">
                        <ShowcaseBadgeIcon name={landingData.hero?.showcaseBadgeTopLeftIcon} fallback="activity" className="h-4 w-4" />
                      </span>
                      <select
                        value={landingData.hero?.showcaseBadgeTopLeftIcon || "activity"}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            hero: { ...landingData.hero, showcaseBadgeTopLeftIcon: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold cursor-pointer"
                      >
                        {Object.entries(SHOWCASE_BADGE_ICONS).map(([key, { label }]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Bottom-Right Badge Label
                    </label>
                    <input
                      type="text"
                      value={landingData.hero?.showcaseBadgeBottomRightLabel || "AI Core"}
                      placeholder="e.g. AI Core"
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          hero: { ...landingData.hero, showcaseBadgeBottomRightLabel: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Bottom-Right Badge Value
                    </label>
                    <input
                      type="text"
                      value={landingData.hero?.showcaseBadgeBottomRight || "Autonomous RAG"}
                      placeholder="e.g. Autonomous RAG"
                      onChange={(e) =>
                        setLandingData({
                          ...landingData,
                          hero: { ...landingData.hero, showcaseBadgeBottomRight: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Bottom-Right Badge Icon
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white">
                        <ShowcaseBadgeIcon name={landingData.hero?.showcaseBadgeBottomRightIcon} fallback="sparkles" className="h-4 w-4" />
                      </span>
                      <select
                        value={landingData.hero?.showcaseBadgeBottomRightIcon || "sparkles"}
                        onChange={(e) =>
                          setLandingData({
                            ...landingData,
                            hero: { ...landingData.hero, showcaseBadgeBottomRightIcon: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold cursor-pointer"
                      >
                        {Object.entries(SHOWCASE_BADGE_ICONS).map(([key, { label }]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <FileUploadControl
                      label="Hero Right Showcase Image (Cloudinary Supported)"
                      value={landingData.hero?.imageUrl || ""}
                      placeholder="e.g. Unsplash URL or Upload Cloudinary Image"
                      helperText="Displayed inside 3D glassmorphic studio canvas"
                      onChange={(val) =>
                        setLandingData({
                          ...landingData,
                          hero: { ...landingData.hero, imageUrl: val },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Social Proof Text (Displayed under Testimonials Rating)
                </label>
                <input
                  type="text"
                  value={landingData.hero?.socialProofText || "Engineered 50+ successful web & AI applications"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      hero: { ...landingData.hero, socialProofText: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-medium"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 02.B: INTERACTIVE TABLET BROWSER & LIVE PROJECTS SHOWCASE */}
        {activeSectionId === "tabletShowcase" && (
          <div className="space-y-6">
            {/* 1. Header & Text Content Configuration */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                    02.B
                  </span>
                  <h3 className="text-sm font-bold">Interactive iPad Browser Header & Settings</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLandingData({
                      ...landingData,
                      tabletShowcase: DEFAULT_TABLET_SHOWCASE_DATA,
                    });
                    toast.info("Reset tablet showcase to defaults");
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset Defaults</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Pill Badge Text
                  </label>
                  <input
                    type="text"
                    value={tabletConfigData.badge || ""}
                    placeholder="e.g. Interactive Production Sandbox"
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        tabletShowcase: { ...tabletConfigData, badge: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Pill Badge Icon
                  </label>
                  <select
                    value={tabletConfigData.badgeIcon || "sparkles"}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        tabletShowcase: { ...tabletConfigData, badgeIcon: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-semibold cursor-pointer"
                  >
                    <option value="sparkles">Sparkles (Default)</option>
                    <option value="globe">Globe (Worldwide)</option>
                    <option value="laptop">Laptop / Device</option>
                    <option value="zap">Zap / Fast</option>
                    <option value="code2">Code2 / Engineering</option>
                    <option value="layers">Layers / Architecture</option>
                    <option value="boxes">Boxes / Pods</option>
                    <option value="terminal">Terminal / CLI</option>
                    <option value="shield">Shield / Enterprise</option>
                    <option value="bot">Bot / AI Copilot</option>
                    <option value="cpu">Cpu / Hardware</option>
                    <option value="compass">Compass / Explore</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Headline Title (Prefix)
                  </label>
                  <input
                    type="text"
                    value={tabletConfigData.title || ""}
                    placeholder="e.g. Explore Deployed"
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        tabletShowcase: { ...tabletConfigData, title: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Headline Highlight (Orange Accent Text)
                  </label>
                  <input
                    type="text"
                    value={tabletConfigData.titleHighlight || ""}
                    placeholder="e.g. Architectures Live"
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        tabletShowcase: { ...tabletConfigData, titleHighlight: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-amber-500 font-extrabold"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Subtitle / Description Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={tabletConfigData.subtitle || ""}
                    placeholder="Browse real websites and web applications directly inside the embedded iPad..."
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        tabletShowcase: { ...tabletConfigData, subtitle: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] p-3 text-xs text-slate-900 dark:text-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Side Project List Title
                  </label>
                  <input
                    type="text"
                    value={tabletConfigData.projectsTitle || ""}
                    placeholder="e.g. Deployed Systems"
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        tabletShowcase: { ...tabletConfigData, projectsTitle: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Default Selected Project (On Load)
                  </label>
                  <select
                    value={tabletConfigData.defaultProjectId || (tabletConfigData.projects?.[0]?.id || "")}
                    onChange={(e) => handleSetDefaultProject(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-semibold cursor-pointer"
                  >
                    {(tabletConfigData.projects || []).map((p: ShowcaseProject) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.displayUrl || p.liveUrl})
                      </option>
                    ))}
                  </select>
                </div>

                {/* "Explore more" button under the Deployed Systems list */}
                <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">&quot;Explore more&quot; Button</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Shown below the project list on the left of the tablet.
                      </p>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exploreMoreData.enabled}
                        onChange={(e) => updateExploreMore({ enabled: e.target.checked })}
                        className="h-4 w-4 accent-violet-600"
                      />
                      Show button
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Button Text</label>
                      <input
                        type="text"
                        value={exploreMoreData.label}
                        placeholder="e.g. Explore more"
                        onChange={(e) => updateExploreMore({ label: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Navigate Link (page path or full URL)
                      </label>
                      <input
                        type="text"
                        value={exploreMoreData.href}
                        placeholder="e.g. /case-studies or https://example.com"
                        onChange={(e) => updateExploreMore({ href: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!exploreMoreData.openInNewTab}
                      onChange={(e) => updateExploreMore({ openInNewTab: e.target.checked })}
                      className="h-4 w-4 accent-violet-600"
                    />
                    Open in a new tab
                  </label>
                </div>
              </div>
            </div>

            {/* 2. Deployed Projects Link Manager (Full CRUD) */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-violet-600" />
                  <h3 className="text-sm font-bold">
                    Live Deployed Projects ({(tabletConfigData.projects || []).length})
                  </h3>
                </div>
                {!showAddProjectForm && (
                  <button
                    type="button"
                    onClick={handleOpenAddProject}
                    className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Live Project</span>
                  </button>
                )}
              </div>

              {/* Add / Edit Project Form Box */}
              {showAddProjectForm && (
                <div className="p-4 rounded-xl bg-violet-50/50 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-900/40 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                      {editingProjectId ? "Edit Deployed Project" : "Add New Live Deployed Project"}
                    </h4>
                    <button
                      type="button"
                      onClick={handleCancelProjectForm}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Project Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Bhaskar Budha Portfolio"
                        value={projectFormName}
                        onChange={(e) => setProjectFormName(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-2 text-xs font-bold text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Category Tag
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. AI Portfolio, Enterprise, Community Portal"
                        value={projectFormCategory}
                        onChange={(e) => setProjectFormCategory(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Live Site URL (Embedded in iPad)
                      </label>
                      <input
                        type="url"
                        placeholder="https://example.com"
                        value={projectFormLiveUrl}
                        onChange={(e) => setProjectFormLiveUrl(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-2 text-xs font-mono text-violet-600 dark:text-violet-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Clean Display Domain (In Address Bar)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. example.com"
                        value={projectFormDisplayUrl}
                        onChange={(e) => setProjectFormDisplayUrl(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-2 text-xs font-mono text-slate-700 dark:text-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        System Status
                      </label>
                      <select
                        value={projectFormStatus}
                        onChange={(e) => setProjectFormStatus(e.target.value as "live" | "demo" | "preview")}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <option value="live">Live Production (Green Dot)</option>
                        <option value="demo">Demo Sandbox (Amber Dot)</option>
                        <option value="preview">Preview Stage (Blue Dot)</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <PreviewImageUploader
                        mode={projectFormPreviewMode}
                        onModeChange={setProjectFormPreviewMode}
                        imageUrl={projectFormThumbnail}
                        onImageChange={setProjectFormThumbnail}
                        liveUrl={projectFormLiveUrl}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <MobilePreviewUploader
                        imageUrl={projectFormMobileThumbnail}
                        onImageChange={setProjectFormMobileThumbnail}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleCancelProjectForm}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveProjectForm}
                      className="px-4 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{editingProjectId ? "Update Project" : "Add Project"}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Projects List */}
              <div className="space-y-2">
                {(tabletConfigData.projects || []).map((project: ShowcaseProject, idx: number) => {
                  const isDefault = (tabletConfigData.defaultProjectId || tabletConfigData.projects?.[0]?.id) === project.id;

                  return (
                    <div
                      key={project.id}
                      className={cn(
                        "flex items-center justify-between p-3.5 rounded-xl border transition-all duration-150",
                        isDefault
                          ? "border-violet-300 dark:border-violet-900/60 bg-violet-50/40 dark:bg-violet-950/20"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-[#0f1422]"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Reorder Buttons */}
                        <div className="flex flex-col gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveProject(idx, "up")}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-20 text-slate-500 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === (tabletConfigData.projects?.length || 1) - 1}
                            onClick={() => handleMoveProject(idx, "down")}
                            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-20 text-slate-500 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Status Dot */}
                        <span
                          className={cn(
                            "h-2.5 w-2.5 rounded-full shrink-0",
                            project.status === "demo"
                              ? "bg-amber-400"
                              : project.status === "preview"
                              ? "bg-blue-400"
                              : "bg-emerald-400 animate-pulse"
                          )}
                          title={
                            project.status === "demo"
                              ? "Demo Sandbox"
                              : project.status === "preview"
                              ? "Preview Stage"
                              : "Live Production"
                          }
                        />

                        {/* Title & URLs */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                              {project.name}
                            </span>
                            {project.category && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {project.category}
                              </span>
                            )}
                            {isDefault && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
                                Default Active
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRecheckProject(project.id)}
                              disabled={checkingProjectIds.includes(project.id)}
                              title="Click to re-check whether this site can be embedded"
                              className={cn(
                                "px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer disabled:opacity-60",
                                project.embedStatus === "embeddable"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900/60"
                                  : project.embedStatus === "blocked"
                                  ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900/60"
                                  : project.embedStatus === "unreachable"
                                  ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-900/60"
                                  : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                              )}
                            >
                              {checkingProjectIds.includes(project.id)
                                ? "Checking..."
                                : project.embedStatus === "embeddable"
                                ? "Live embed OK"
                                : project.embedStatus === "blocked"
                                ? "Blocked · using preview"
                                : project.embedStatus === "unreachable"
                                ? "Unreachable"
                                : "Not checked · click"}
                            </button>
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {project.displayUrl || project.liveUrl}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1.5 shrink-0 ml-3">
                        {!isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultProject(project.id)}
                            className="px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            title="Set as Default Active Project on page load"
                          >
                            Make Default
                          </button>
                        )}

                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                          title="Open live URL in new tab"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleOpenEditProject(project)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-violet-600 cursor-pointer"
                          title="Edit Project"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteProject(project.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-400 hover:text-red-500 cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 03: STATS & KEY METRICS BAR CONFIGURATOR */}
        {activeSectionId === "stats" && (
          <div className="space-y-6">
            {/* HEADER COPY CONFIGURATOR */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                  03.A
                </span>
                <h3 className="text-sm font-bold">Stats Section Header Copy</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Pill Badge Text
                  </label>
                  <input
                    type="text"
                    value={landingData.statsHeader?.badge ?? DEFAULT_STATS_HEADER.badge}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        statsHeader: { ...landingData.statsHeader, badge: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Title Prefix Text
                  </label>
                  <input
                    type="text"
                    value={landingData.statsHeader?.title ?? DEFAULT_STATS_HEADER.title}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        statsHeader: { ...landingData.statsHeader, title: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Title Highlight (Orange/Gradient Text)
                  </label>
                  <input
                    type="text"
                    value={landingData.statsHeader?.titleHighlight ?? DEFAULT_STATS_HEADER.titleHighlight}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        statsHeader: { ...landingData.statsHeader, titleHighlight: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-amber-500 font-extrabold"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Subtitle Description
                  </label>
                  <textarea
                    rows={2}
                    value={landingData.statsHeader?.subtitle ?? DEFAULT_STATS_HEADER.subtitle}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        statsHeader: { ...landingData.statsHeader, subtitle: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] p-3 text-xs font-medium"
                  />
                </div>
              </div>
            </div>

            {/* STAT METRICS CONFIGURATOR (FULL CRUD) */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                    03.B
                  </span>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-violet-600" />
                    Key Metrics Counters ({(landingData.stats || DEFAULT_STATS_DATA).length} Stats)
                  </h3>
                </div>
              </div>

              {/* Add New Stat Item Box */}
              <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-200 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold text-violet-700 dark:text-violet-300">Add New Stat Counter</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="number"
                    placeholder="Value (e.g. 89)..."
                    value={newStatValue}
                    onChange={(e) => setNewStatValue(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                  />

                  <input
                    type="text"
                    placeholder="Suffix (e.g. %, +)..."
                    value={newStatSuffix}
                    onChange={(e) => setNewStatSuffix(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                  />

                  <input
                    type="text"
                    placeholder="Label (e.g. Growth in business value)..."
                    value={newStatLabel}
                    onChange={(e) => setNewStatLabel(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddStatItem}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Stat Counter</span>
                </button>
              </div>

              {/* LIST OF STAT ITEMS */}
              <div className="space-y-3">
                {(landingData.stats || DEFAULT_STATS_DATA).map((item: any, idx: number) => (
                  <div
                    key={item.id || idx}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 shadow-2xs group"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className="font-mono text-xs font-bold text-slate-400 w-6 shrink-0">
                        {idx + 1}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1 min-w-0">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Value</label>
                          <input
                            type="number"
                            value={item.value ?? 0}
                            onChange={(e) => handleUpdateStatItem(idx, "value", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-slate-900 dark:text-white font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Suffix</label>
                          <input
                            type="text"
                            value={item.suffix || ""}
                            onChange={(e) => handleUpdateStatItem(idx, "suffix", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-slate-900 dark:text-white font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Label</label>
                          <input
                            type="text"
                            value={item.label || ""}
                            onChange={(e) => handleUpdateStatItem(idx, "label", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-slate-700 dark:text-slate-300 font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveStatItem(idx, "up")}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-600 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={idx === (landingData.stats || DEFAULT_STATS_DATA).length - 1}
                        onClick={() => handleMoveStatItem(idx, "down")}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-600 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteStatItem(idx)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 transition-colors cursor-pointer ml-1"
                        title="Delete Stat"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 08: TESTIMONIALS SECTION — MANAGED VIA DEDICATED TESTIMONIALS PAGE EDITOR */}
        {activeSectionId === "testimonials" && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                #08
              </span>
              <h3 className="text-sm font-bold">Testimonials Section Copy Configuration</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              The landing page pulls its testimonials badge, title, subtitle, rating trust metrics,
              review button, and "Explore All Testimonials" button live from the same content used on the
              public <span className="font-bold text-slate-700 dark:text-slate-300">/testimonials</span> page.
              To edit that copy, open{" "}
              <span className="font-bold text-violet-600 dark:text-violet-300">
                Testimonials Page → Testimonials &amp; Reviews Section
              </span>{" "}
              in the sidebar. Changes made there update this landing section automatically — no separate
              configuration is needed here.
            </p>
          </div>
        )}

        {/* SECTION 05: TECH STACK & ARCHITECTURE CONFIGURATOR */}
        {activeSectionId === "techstack" && (
          <div className="space-y-6">
            {/* HEADER COPY CONFIGURATOR */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                  05.A
                </span>
                <h3 className="text-sm font-bold">Tech Stack Section Header Copy</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Pill Badge Text
                  </label>
                  <input
                    type="text"
                    value={landingData.techStackHeader?.badge || "Tech Stack & Architecture"}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        techStackHeader: { ...landingData.techStackHeader, badge: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Title Prefix Text
                  </label>
                  <input
                    type="text"
                    value={landingData.techStackHeader?.title || "Built with Modern"}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        techStackHeader: { ...landingData.techStackHeader, title: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Title Highlight (Orange/Gradient Text)
                  </label>
                  <input
                    type="text"
                    value={landingData.techStackHeader?.titleHighlight || "Battle-Tested Technologies"}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        techStackHeader: { ...landingData.techStackHeader, titleHighlight: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-amber-500 font-extrabold"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Subtitle Description
                  </label>
                  <textarea
                    rows={2}
                    value={landingData.techStackHeader?.subtitle || "We leverage cutting-edge frameworks, cloud platforms, and AI SDKs to build enterprise-grade software."}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        techStackHeader: { ...landingData.techStackHeader, subtitle: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] p-3 text-xs font-medium"
                  />
                </div>
              </div>
            </div>

            {/* TECH CATEGORIES CONFIGURATOR (FULL CRUD) */}
            <div className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-gradient-to-b from-white via-violet-50/20 to-white dark:from-[#131927] dark:to-[#131927] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                    05.B
                  </span>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Layers className="h-4 w-4 text-violet-600" />
                    Tech Stack Categories ({(landingData.techCategories || DEFAULT_TECH_CATEGORIES).length} Categories)
                  </h3>
                </div>
              </div>

              {/* Add New Category Box */}
              <div className="flex items-center gap-2 p-3 rounded-xl bg-violet-500/10 border border-violet-200 dark:border-slate-800">
                <input
                  type="text"
                  placeholder="Create new Tech Category (e.g. AI & LLM Infra)..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={handleAddTechCategory}
                  className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Category</span>
                </button>
              </div>

              {/* Category Badges Pills */}
              <div className="flex flex-wrap gap-2 pt-2">
                {(landingData.techCategories || DEFAULT_TECH_CATEGORIES).map((cat: any) => (
                  <div
                    key={cat.id || cat.name}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 text-xs font-bold"
                  >
                    <span>{cat.name}</span>
                    {cat.id !== "all" && cat.name !== "All Technologies" && (
                      <button
                        type="button"
                        onClick={() => handleDeleteTechCategory(cat.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        title="Delete Category"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* TECH STACK ITEMS CONFIGURATOR (FULL CRUD WITH CLOUDINARY LOGO UPLOAD) */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                    05.C
                  </span>
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <FileCode className="h-4 w-4 text-violet-600" />
                    Tech Stack Items Grid ({(landingData.techItems || DEFAULT_TECH_ITEMS).length} Technologies)
                  </h3>
                </div>
              </div>

              {/* Add New Tech Stack Item Box */}
              <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-200 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold text-violet-700 dark:text-violet-300">Add New Technology to Stack</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Tech Name (e.g. OpenAI GPT-4o)..."
                    value={newTechName}
                    onChange={(e) => setNewTechName(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                  />

                  <select
                    value={newTechCategory}
                    onChange={(e) => setNewTechCategory(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-bold"
                  >
                    {(landingData.techCategories || DEFAULT_TECH_CATEGORIES)
                      .filter((c: any) => c.id !== "all" && c.name !== "All Technologies")
                      .map((c: any) => (
                        <option key={c.id || c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                  </select>

                  <input
                    type="text"
                    placeholder="Tagline / Subtext (e.g. LLM RAG Pipeline)..."
                    value={newTechTagline}
                    onChange={(e) => setNewTechTagline(e.target.value)}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs font-medium"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                  <div className="flex-1">
                    <FileUploadControl
                      label="Tech Logo Image (PNG / SVG via Cloudinary)"
                      value={newTechIconUrl}
                      placeholder="e.g. Cloudinary Image URL or PNG link..."
                      onChange={(val) => setNewTechIconUrl(val)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddTechItem}
                    className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer self-end"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Technology</span>
                  </button>
                </div>
              </div>

              {/* LIST OF TECH STACK ITEMS */}
              <div className="space-y-3">
                {(landingData.techItems || DEFAULT_TECH_ITEMS).map((item: any, idx: number) => (
                  <div
                    key={item.id || idx}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 shadow-2xs group"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className="font-mono text-xs font-bold text-slate-400 w-6 shrink-0">
                        {idx + 1}
                      </span>

                      {/* Image Logo Thumbnail */}
                      <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                        {item.iconUrl ? (
                          <img src={item.iconUrl} alt={item.name} className="h-full w-full object-contain" />
                        ) : (
                          <Code2 className="h-5 w-5 text-violet-600" />
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1 min-w-0">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Tech Name</label>
                          <input
                            type="text"
                            value={item.name || ""}
                            onChange={(e) => handleUpdateTechItem(idx, "name", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-slate-900 dark:text-white font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Category</label>
                          <select
                            value={item.category || "Web Development"}
                            onChange={(e) => handleUpdateTechItem(idx, "category", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-slate-900 dark:text-white font-bold"
                          >
                            {(landingData.techCategories || DEFAULT_TECH_CATEGORIES)
                              .filter((c: any) => c.id !== "all" && c.name !== "All Technologies")
                              .map((c: any) => (
                                <option key={c.id || c.name} value={c.name}>
                                  {c.name}
                                </option>
                              ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Tagline / Subtext</label>
                          <input
                            type="text"
                            value={item.tagline || ""}
                            onChange={(e) => handleUpdateTechItem(idx, "tagline", e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-slate-700 dark:text-slate-300 font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveTechItem(idx, "up")}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-600 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        disabled={idx === (landingData.techItems || DEFAULT_TECH_ITEMS).length - 1}
                        onClick={() => handleMoveTechItem(idx, "down")}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-violet-600 disabled:opacity-30 transition-colors cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteTechItem(idx)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 transition-colors cursor-pointer ml-1"
                        title="Delete Tech Item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 11: CALL TO ACTION (CTA) BANNER CONFIGURATOR */}
        {activeSectionId === "cta" && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                11
              </span>
              <h3 className="text-sm font-bold">Universal Call to Action (CTA) Banner Configurator</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This CTA section is rendered above the footer across <strong>ALL website pages</strong> (Landing Page, About Us, Services, Case Studies, Careers, Blog, Contact, FAQs).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Top Pill Badge Text
                </label>
                <input
                  type="text"
                  value={landingData.ctaBanner?.badge || "Ready to Scale?"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      ctaBanner: { ...landingData.ctaBanner, badge: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Headline Prefix Text
                </label>
                <input
                  type="text"
                  value={landingData.ctaBanner?.title || "Let's Build Your Next"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      ctaBanner: { ...landingData.ctaBanner, title: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Headline Gradient Highlight Text
                </label>
                <input
                  type="text"
                  value={landingData.ctaBanner?.titleHighlight || "Breakthrough Product"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      ctaBanner: { ...landingData.ctaBanner, titleHighlight: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-amber-500 font-extrabold"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  CTA Banner Subtitle / Description Paragraph
                </label>
                <textarea
                  rows={3}
                  value={landingData.ctaBanner?.subtitle || "Partner with our engineering team to design, build, and launch software systems that outperform."}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      ctaBanner: { ...landingData.ctaBanner, subtitle: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] p-3 text-xs text-slate-900 dark:text-white font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Primary CTA Button Label Text
                </label>
                <input
                  type="text"
                  value={landingData.ctaBanner?.buttonText || "Schedule Technical Consultation"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      ctaBanner: { ...landingData.ctaBanner, buttonText: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Primary CTA Button Redirect URL Route
                </label>
                <input
                  type="text"
                  value={landingData.ctaBanner?.buttonLink || "/contact"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      ctaBanner: { ...landingData.ctaBanner, buttonLink: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Secondary Button Label Text
                </label>
                <input
                  type="text"
                  value={landingData.ctaBanner?.secondaryButtonText || "Explore Case Studies"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      ctaBanner: { ...landingData.ctaBanner, secondaryButtonText: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Secondary Button Redirect URL Route
                </label>
                <input
                  type="text"
                  value={landingData.ctaBanner?.secondaryButtonLink || "/case-studies"}
                  onChange={(e) =>
                    setLandingData({
                      ...landingData,
                      ctaBanner: { ...landingData.ctaBanner, secondaryButtonLink: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-violet-600 dark:text-violet-400 font-mono font-bold"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION #12: FOOTER NAVIGATION, BRAND CREDITS & ROUTE CONFIGURATION */}
        {activeSectionId === "footer" && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                  #12
                </span>
                <h3 className="text-sm font-bold">Footer Navigation, Brand Credits & Routes Configuration</h3>
              </div>
              <span className="text-[11px] text-violet-600 dark:text-violet-400 font-semibold bg-violet-50 dark:bg-violet-950/40 px-2.5 py-1 rounded-lg border border-violet-200 dark:border-violet-800/60">
                All footer content & link routes update dynamically live across all pages
              </span>
            </div>

            {/* Brand Logo & Slogan */}
            <div className="space-y-4 pt-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                <Globe className="h-4 w-4" /> 1. Brand Logo & Tagline Description
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <FileUploadControl
                    label="Footer Brand Logo Image (Upload to Cloudinary or Paste URL)"
                    value={landingData.footer?.logoUrl || landingData.footerData?.logoUrl || "/images/clickpointfinal.png"}
                    placeholder="e.g. /images/clickpointfinal.png or Cloudinary URL"
                    helperText="Recommended height: 36px to 45px PNG/SVG transparent logo"
                    onChange={(val) =>
                      setLandingData({
                        ...landingData,
                        footer: { ...landingData.footer, logoUrl: val },
                        footerData: { ...landingData.footerData, logoUrl: val },
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Brand Logo Alt / Fallback Text
                  </label>
                  <input
                    type="text"
                    value={landingData.footer?.logoText || landingData.footerData?.logoText || "Clickpoint Innovations"}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        footer: { ...landingData.footer, logoText: e.target.value },
                        footerData: { ...landingData.footerData, logoText: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Brand Tagline / Slogan Description Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={landingData.footer?.description || landingData.footerData?.description || ""}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        footer: { ...landingData.footer, description: e.target.value },
                        footerData: { ...landingData.footerData, description: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] p-3 text-xs text-slate-900 dark:text-white font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                2. Social Media Handle URLs
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    LinkedIn URL
                  </label>
                  <input
                    type="text"
                    value={landingData.footer?.socialLinks?.linkedin || landingData.footerData?.socialLinks?.linkedin || ""}
                    onChange={(e) => {
                      const social = { ...(landingData.footer?.socialLinks || landingData.footerData?.socialLinks || {}), linkedin: e.target.value };
                      setLandingData({
                        ...landingData,
                        footer: { ...landingData.footer, socialLinks: social },
                        footerData: { ...landingData.footerData, socialLinks: social },
                      });
                    }}
                    placeholder="https://linkedin.com/company/..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Twitter / X URL
                  </label>
                  <input
                    type="text"
                    value={landingData.footer?.socialLinks?.twitter || landingData.footerData?.socialLinks?.twitter || ""}
                    onChange={(e) => {
                      const social = { ...(landingData.footer?.socialLinks || landingData.footerData?.socialLinks || {}), twitter: e.target.value };
                      setLandingData({
                        ...landingData,
                        footer: { ...landingData.footer, socialLinks: social },
                        footerData: { ...landingData.footerData, socialLinks: social },
                      });
                    }}
                    placeholder="https://x.com/..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Instagram URL
                  </label>
                  <input
                    type="text"
                    value={landingData.footer?.socialLinks?.instagram || landingData.footerData?.socialLinks?.instagram || ""}
                    onChange={(e) => {
                      const social = { ...(landingData.footer?.socialLinks || landingData.footerData?.socialLinks || {}), instagram: e.target.value };
                      setLandingData({
                        ...landingData,
                        footer: { ...landingData.footer, socialLinks: social },
                        footerData: { ...landingData.footerData, socialLinks: social },
                      });
                    }}
                    placeholder="https://instagram.com/..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    YouTube URL
                  </label>
                  <input
                    type="text"
                    value={landingData.footer?.socialLinks?.youtube || landingData.footerData?.socialLinks?.youtube || ""}
                    onChange={(e) => {
                      const social = { ...(landingData.footer?.socialLinks || landingData.footerData?.socialLinks || {}), youtube: e.target.value };
                      setLandingData({
                        ...landingData,
                        footer: { ...landingData.footer, socialLinks: social },
                        footerData: { ...landingData.footerData, socialLinks: social },
                      });
                    }}
                    placeholder="https://youtube.com/..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Navigation Columns Editor */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  3. Footer Navigation Columns & Redirect Routes
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    const cols = [...(landingData.footer?.columns || landingData.footerData?.columns || DEFAULT_FOOTER_DATA.columns)];
                    cols.push({ title: "New Section", links: [{ label: "New Link", href: "/contact" }] });
                    setLandingData({
                      ...landingData,
                      footer: { ...landingData.footer, columns: cols },
                      footerData: { ...landingData.footerData, columns: cols },
                    });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-300 text-xs font-bold border border-violet-200 dark:border-violet-800/60 hover:bg-violet-100 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Navigation Column
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {(landingData.footer?.columns || landingData.footerData?.columns || DEFAULT_FOOTER_DATA.columns).map((col: any, colIdx: number) => (
                  <div key={colIdx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0f19] space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Column #{colIdx + 1} Title
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const cols = [...(landingData.footer?.columns || landingData.footerData?.columns || DEFAULT_FOOTER_DATA.columns)];
                          cols.splice(colIdx, 1);
                          setLandingData({
                            ...landingData,
                            footer: { ...landingData.footer, columns: cols },
                            footerData: { ...landingData.footerData, columns: cols },
                          });
                        }}
                        className="text-red-500 hover:text-red-700 text-xs p-1"
                        title="Remove Column"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={col.title || ""}
                      onChange={(e) => {
                        const cols = JSON.parse(JSON.stringify(landingData.footer?.columns || landingData.footerData?.columns || DEFAULT_FOOTER_DATA.columns));
                        cols[colIdx].title = e.target.value;
                        setLandingData({
                          ...landingData,
                          footer: { ...landingData.footer, columns: cols },
                          footerData: { ...landingData.footerData, columns: cols },
                        });
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131927] px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
                    />

                    <div className="pt-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase text-slate-500">Links ({col.links?.length || 0})</span>
                        <button
                          type="button"
                          onClick={() => {
                            const cols = JSON.parse(JSON.stringify(landingData.footer?.columns || landingData.footerData?.columns || DEFAULT_FOOTER_DATA.columns));
                            cols[colIdx].links = cols[colIdx].links || [];
                            cols[colIdx].links.push({ label: "Page Link", href: "/contact" });
                            setLandingData({
                              ...landingData,
                              footer: { ...landingData.footer, columns: cols },
                              footerData: { ...landingData.footerData, columns: cols },
                            });
                          }}
                          className="text-[11px] font-bold text-violet-600 hover:underline"
                        >
                          + Add Link
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {Array.isArray(col.links) && col.links.map((link: any, linkIdx: number) => (
                          <div key={linkIdx} className="p-2 rounded-lg bg-white dark:bg-[#131927] border border-slate-200 dark:border-slate-800 space-y-1.5 relative group">
                            <button
                              type="button"
                              onClick={() => {
                                const cols = JSON.parse(JSON.stringify(landingData.footer?.columns || landingData.footerData?.columns || DEFAULT_FOOTER_DATA.columns));
                                cols[colIdx].links.splice(linkIdx, 1);
                                setLandingData({
                                  ...landingData,
                                  footer: { ...landingData.footer, columns: cols },
                                  footerData: { ...landingData.footerData, columns: cols },
                                });
                              }}
                              className="absolute top-2 right-2 text-slate-400 hover:text-red-500"
                            >
                              <X className="h-3 w-3" />
                            </button>
                            <input
                              type="text"
                              value={link.label || ""}
                              onChange={(e) => {
                                const cols = JSON.parse(JSON.stringify(landingData.footer?.columns || landingData.footerData?.columns || DEFAULT_FOOTER_DATA.columns));
                                cols[colIdx].links[linkIdx].label = e.target.value;
                                setLandingData({
                                  ...landingData,
                                  footer: { ...landingData.footer, columns: cols },
                                  footerData: { ...landingData.footerData, columns: cols },
                                });
                              }}
                              placeholder="Link Label"
                              className="w-full text-xs font-bold bg-transparent border-b border-slate-200 dark:border-slate-700 pb-0.5 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={link.href || ""}
                              onChange={(e) => {
                                const cols = JSON.parse(JSON.stringify(landingData.footer?.columns || landingData.footerData?.columns || DEFAULT_FOOTER_DATA.columns));
                                cols[colIdx].links[linkIdx].href = e.target.value;
                                setLandingData({
                                  ...landingData,
                                  footer: { ...landingData.footer, columns: cols },
                                  footerData: { ...landingData.footerData, columns: cols },
                                });
                              }}
                              placeholder="Href / Route (e.g. /about)"
                              className="w-full text-[11px] font-mono text-violet-600 dark:text-violet-400 bg-transparent focus:outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Copyright & Legal Links */}
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                4. Copyright Notice & Bottom Utility Links
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Copyright Line Notice Text
                  </label>
                  <input
                    type="text"
                    value={landingData.footer?.copyrightText || landingData.footerData?.copyrightText || ""}
                    onChange={(e) =>
                      setLandingData({
                        ...landingData,
                        footer: { ...landingData.footer, copyrightText: e.target.value },
                        footerData: { ...landingData.footerData, copyrightText: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bottom Legal Utility Links
                  </label>
                  <div className="space-y-2">
                    {(landingData.footer?.bottomLinks || landingData.footerData?.bottomLinks || DEFAULT_FOOTER_DATA.bottomLinks).map((bLink: any, bIdx: number) => (
                      <div key={bIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={bLink.label || ""}
                          onChange={(e) => {
                            const bLinks = JSON.parse(JSON.stringify(landingData.footer?.bottomLinks || landingData.footerData?.bottomLinks || DEFAULT_FOOTER_DATA.bottomLinks));
                            bLinks[bIdx].label = e.target.value;
                            setLandingData({
                              ...landingData,
                              footer: { ...landingData.footer, bottomLinks: bLinks },
                              footerData: { ...landingData.footerData, bottomLinks: bLinks },
                            });
                          }}
                          placeholder="Label"
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
                        />
                        <input
                          type="text"
                          value={bLink.href || ""}
                          onChange={(e) => {
                            const bLinks = JSON.parse(JSON.stringify(landingData.footer?.bottomLinks || landingData.footerData?.bottomLinks || DEFAULT_FOOTER_DATA.bottomLinks));
                            bLinks[bIdx].href = e.target.value;
                            setLandingData({
                              ...landingData,
                              footer: { ...landingData.footer, bottomLinks: bLinks },
                              footerData: { ...landingData.footerData, bottomLinks: bLinks },
                            });
                          }}
                          placeholder="Href Route"
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3 py-1.5 text-xs font-mono text-violet-600 dark:text-violet-400"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GENERIC SECTION FORM EDITOR FOR SECTIONS #03 TO #10 */}
        {["services", "industries", "timeline", "blog", "testimonials", "faqs", "stats"].includes(activeSectionId) && (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-violet-600 bg-violet-500/10 px-2 py-0.5 rounded">
                  #{currentSectionMeta.number}
                </span>
                <h3 className="text-sm font-bold">{currentSectionMeta.title} Copy Configuration</h3>
              </div>
              {activeSectionId === "blog" && (
                <span className="text-[11px] text-violet-600 dark:text-violet-400 font-semibold bg-violet-50 dark:bg-violet-950/40 px-2.5 py-1 rounded-lg border border-violet-200 dark:border-violet-800/60">
                  Articles are synced automatically from Blog Manager (/blog)
                </span>
              )}
              {activeSectionId === "timeline" && (
                <span className="text-[11px] text-violet-600 dark:text-violet-400 font-semibold bg-violet-50 dark:bg-violet-950/40 px-2.5 py-1 rounded-lg border border-violet-200 dark:border-violet-800/60">
                  Milestones are synced automatically from Journey Manager (/journey)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Section Pill Badge Text
                </label>
                <input
                  type="text"
                  value={
                    landingData[`${activeSectionId}Header`]?.badge ||
                    landingData.faqHeader?.badge ||
                    landingData.faqsHeader?.badge ||
                    landingData.timelineHeader?.badge ||
                    landingData.journeyHeader?.badge ||
                    landingData[activeSectionId]?.badge ||
                    ""
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const updateObj: any = {
                      ...landingData,
                      [`${activeSectionId}Header`]: {
                        ...landingData[`${activeSectionId}Header`],
                        badge: val,
                      },
                    };
                    if (activeSectionId === "timeline") {
                      updateObj.timelineHeader = { ...landingData.timelineHeader, badge: val };
                      updateObj.journeyHeader = { ...landingData.journeyHeader, badge: val };
                    }
                    if (activeSectionId === "faqs" || activeSectionId === "faq") {
                      updateObj.faqHeader = { ...landingData.faqHeader, ...landingData.faqsHeader, badge: val };
                      updateObj.faqsHeader = { ...landingData.faqsHeader, ...landingData.faqHeader, badge: val };
                    }
                    setLandingData(updateObj);
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Section Title Prefix
                </label>
                <input
                  type="text"
                  value={
                    landingData[`${activeSectionId}Header`]?.title ||
                    landingData.faqHeader?.title ||
                    landingData.faqsHeader?.title ||
                    landingData.timelineHeader?.title ||
                    landingData.journeyHeader?.title ||
                    landingData[activeSectionId]?.title ||
                    ""
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const updateObj: any = {
                      ...landingData,
                      [`${activeSectionId}Header`]: {
                        ...landingData[`${activeSectionId}Header`],
                        title: val,
                      },
                    };
                    if (activeSectionId === "timeline") {
                      updateObj.timelineHeader = { ...landingData.timelineHeader, title: val };
                      updateObj.journeyHeader = { ...landingData.journeyHeader, title: val };
                    }
                    if (activeSectionId === "faqs" || activeSectionId === "faq") {
                      updateObj.faqHeader = { ...landingData.faqHeader, ...landingData.faqsHeader, title: val };
                      updateObj.faqsHeader = { ...landingData.faqsHeader, ...landingData.faqHeader, title: val };
                    }
                    setLandingData(updateObj);
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Section Title Highlight (Orange/Gradient)
                </label>
                <input
                  type="text"
                  value={
                    landingData[`${activeSectionId}Header`]?.titleHighlight ||
                    landingData.faqHeader?.titleHighlight ||
                    landingData.faqsHeader?.titleHighlight ||
                    landingData.timelineHeader?.titleHighlight ||
                    landingData.journeyHeader?.titleHighlight ||
                    landingData[activeSectionId]?.titleHighlight ||
                    ""
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const updateObj: any = {
                      ...landingData,
                      [`${activeSectionId}Header`]: {
                        ...landingData[`${activeSectionId}Header`],
                        titleHighlight: val,
                      },
                    };
                    if (activeSectionId === "timeline") {
                      updateObj.timelineHeader = { ...landingData.timelineHeader, titleHighlight: val };
                      updateObj.journeyHeader = { ...landingData.journeyHeader, titleHighlight: val };
                    }
                    if (activeSectionId === "faqs" || activeSectionId === "faq") {
                      updateObj.faqHeader = { ...landingData.faqHeader, ...landingData.faqsHeader, titleHighlight: val };
                      updateObj.faqsHeader = { ...landingData.faqsHeader, ...landingData.faqHeader, titleHighlight: val };
                    }
                    setLandingData(updateObj);
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] px-3.5 py-2 text-xs text-amber-500 font-extrabold"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Section Subtitle / Description Paragraph
                </label>
                <textarea
                  rows={3}
                  value={
                    landingData[`${activeSectionId}Header`]?.subtitle ||
                    landingData.faqHeader?.subtitle ||
                    landingData.faqsHeader?.subtitle ||
                    landingData.timelineHeader?.subtitle ||
                    landingData.journeyHeader?.subtitle ||
                    landingData[activeSectionId]?.subtitle ||
                    ""
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const updateObj: any = {
                      ...landingData,
                      [`${activeSectionId}Header`]: {
                        ...landingData[`${activeSectionId}Header`],
                        subtitle: val,
                      },
                    };
                    if (activeSectionId === "timeline") {
                      updateObj.timelineHeader = { ...landingData.timelineHeader, subtitle: val };
                      updateObj.journeyHeader = { ...landingData.journeyHeader, subtitle: val };
                    }
                    if (activeSectionId === "faqs" || activeSectionId === "faq") {
                      updateObj.faqHeader = { ...landingData.faqHeader, ...landingData.faqsHeader, subtitle: val };
                      updateObj.faqsHeader = { ...landingData.faqsHeader, ...landingData.faqHeader, subtitle: val };
                    }
                    setLandingData(updateObj);
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b0f19] p-3 text-xs text-slate-900 dark:text-white font-medium"
                />
              </div>

              {(activeSectionId === "faqs" || activeSectionId === "faq") && (
                <div className="md:col-span-2 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                        <HelpCircle className="h-4 w-4" />
                        Landing Page Manual FAQ Selector ({availableFaqs.length} Available)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Select specific FAQs below to feature on the homepage. If no questions are checked, the top 6 FAQs will be shown automatically.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const allIds = availableFaqs.map((f) => f.id);
                          setLandingData({
                            ...landingData,
                            faqHeader: { ...landingData.faqHeader, selectedFaqIds: allIds },
                            faqsHeader: { ...landingData.faqsHeader, selectedFaqIds: allIds },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLandingData({
                            ...landingData,
                            faqHeader: { ...landingData.faqHeader, selectedFaqIds: [] },
                            faqsHeader: { ...landingData.faqsHeader, selectedFaqIds: [] },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Currently Selected:{" "}
                    <span className="text-violet-600 dark:text-violet-400 font-extrabold">
                      {(landingData.faqHeader?.selectedFaqIds || landingData.faqsHeader?.selectedFaqIds || []).length} FAQs
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {availableFaqs.map((faq) => {
                      const selectedIds: string[] =
                        landingData.faqHeader?.selectedFaqIds ||
                        landingData.faqsHeader?.selectedFaqIds ||
                        [];
                      const isChecked = selectedIds.includes(faq.id);

                      return (
                        <label
                          key={faq.id}
                          className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                            isChecked
                              ? "border-violet-500/60 bg-violet-50/50 dark:bg-violet-950/20"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0f19]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const nextIds = e.target.checked
                                ? [...selectedIds, faq.id]
                                : selectedIds.filter((id) => id !== faq.id);
                              setLandingData({
                                ...landingData,
                                faqHeader: { ...landingData.faqHeader, selectedFaqIds: nextIds },
                                faqsHeader: { ...landingData.faqsHeader, selectedFaqIds: nextIds },
                              });
                            }}
                            className="mt-0.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-violet-100 dark:bg-slate-800 text-violet-600 dark:text-violet-300 mb-1">
                              {faq.category || "General"}
                            </span>
                            <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                              {faq.question}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {faq.answer}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SERVICES MANUAL SELECTOR */}
              {activeSectionId === "services" && (
                <div className="md:col-span-2 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                        <Boxes className="h-4 w-4" />
                        Landing Page Manual Services Selector ({availableServices.length} Available)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Select specific engineering capabilities below to feature on the homepage. If no services are checked, the top 6 services will be shown automatically.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const allIds = availableServices.map((s) => s.id);
                          setLandingData({
                            ...landingData,
                            servicesHeader: { ...landingData.servicesHeader, selectedServiceIds: allIds },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLandingData({
                            ...landingData,
                            servicesHeader: { ...landingData.servicesHeader, selectedServiceIds: [] },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Currently Selected:{" "}
                    <span className="text-violet-600 dark:text-violet-400 font-extrabold">
                      {(landingData.servicesHeader?.selectedServiceIds || []).length} Services
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {availableServices.map((srv) => {
                      const selectedIds: string[] = landingData.servicesHeader?.selectedServiceIds || [];
                      const isChecked = selectedIds.includes(srv.id);

                      return (
                        <label
                          key={srv.id}
                          className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                            isChecked
                              ? "border-violet-500/60 bg-violet-50/50 dark:bg-violet-950/20"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0f19]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const nextIds = e.target.checked
                                ? [...selectedIds, srv.id]
                                : selectedIds.filter((id) => id !== srv.id);
                              setLandingData({
                                ...landingData,
                                servicesHeader: { ...landingData.servicesHeader, selectedServiceIds: nextIds },
                              });
                            }}
                            className="mt-0.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                          />
                          <div className="flex items-start gap-2.5 min-w-0 flex-1">
                            <div className="h-8 w-8 rounded-lg bg-violet-100/80 dark:bg-slate-800 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 border border-violet-200/60 dark:border-slate-700 mt-0.5">
                              <ServiceIcon
                                icon={srv.icon}
                                iconName={srv.iconName}
                                serviceId={srv.id}
                                className="h-4 w-4"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-violet-100 dark:bg-slate-800 text-violet-600 dark:text-violet-300 mb-1">
                                {srv.badge || srv.heroBadge || srv.subtitle || srv.category || "Capability"}
                              </span>
                              <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                                {srv.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                {srv.description || srv.subtitle || srv.desc || srv.shortDesc}
                              </p>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* INDUSTRIES MANUAL SELECTOR */}
              {activeSectionId === "industries" && (
                <div className="md:col-span-2 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                        <Building className="h-4 w-4" />
                        Landing Page Manual Industries Selector ({availableIndustries.length} Available)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Select specific Industry sectors below to feature on the homepage. If no industries are checked, the top 6 sectors will be shown automatically.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const allIds = availableIndustries.map((ind) => ind.id);
                          setLandingData({
                            ...landingData,
                            industriesHeader: { ...landingData.industriesHeader, selectedIndustryIds: allIds },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLandingData({
                            ...landingData,
                            industriesHeader: { ...landingData.industriesHeader, selectedIndustryIds: [] },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Currently Selected:{" "}
                    <span className="text-violet-600 dark:text-violet-400 font-extrabold">
                      {(landingData.industriesHeader?.selectedIndustryIds || []).length} Industries
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {availableIndustries.map((ind) => {
                      const selectedIds: string[] = landingData.industriesHeader?.selectedIndustryIds || [];
                      const isChecked = selectedIds.includes(ind.id);

                      return (
                        <label
                          key={ind.id}
                          className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                            isChecked
                              ? "border-violet-500/60 bg-violet-50/50 dark:bg-violet-950/20"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0f19]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const nextIds = e.target.checked
                                ? [...selectedIds, ind.id]
                                : selectedIds.filter((id) => id !== ind.id);
                              setLandingData({
                                ...landingData,
                                industriesHeader: { ...landingData.industriesHeader, selectedIndustryIds: nextIds },
                              });
                            }}
                            className="mt-0.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                          />
                          <div className="flex items-start gap-2.5 min-w-0 flex-1">
                            <div className="h-8 w-8 rounded-lg bg-violet-100/80 dark:bg-slate-800 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 border border-violet-200/60 dark:border-slate-700 mt-0.5">
                              <IndustryIcon
                                icon={ind.icon}
                                iconName={ind.iconName}
                                industryId={ind.id}
                                className="h-4 w-4"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-violet-100 dark:bg-slate-800 text-violet-600 dark:text-violet-300 mb-1">
                                {ind.badge || "Domain"}
                              </span>
                              <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                                {ind.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                {ind.description || ind.subtitle}
                              </p>

                              {/* Card Pills & Selective Link Status */}
                              <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[10px]">
                                <span className="font-mono text-violet-600 dark:text-violet-400 truncate max-w-[150px]">
                                  {ind.cardLinkType === "custom"
                                    ? (ind.cardCustomUrl || "Custom URL")
                                    : ind.cardLinkType === "project"
                                    ? `Live: ${ind.selectedProjectId || "First Project"}`
                                    : `/portfolio/${ind.id}`}
                                </span>
                                <span className="text-slate-400 shrink-0">
                                  {((ind.solutions?.length || 0) || (ind.projects?.length || 0)) > 2
                                    ? `2 pills +${Math.max(0, ((ind.solutions?.length || 0) || (ind.projects?.length || 0)) - 2)}`
                                    : "2 pills"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TESTIMONIALS MANUAL SELECTOR */}
              {activeSectionId === "testimonials" && (
                <div className="md:col-span-2 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                        <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                        Landing Page Manual Testimonials Selector ({availableTestimonials.length} Available)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Select specific verified client reviews below to feature on the homepage. If no reviews are checked, the top 3 approved testimonials will be shown automatically.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const allIds = availableTestimonials.map((t) => t.id);
                          setLandingData({
                            ...landingData,
                            testimonialsHeader: { ...landingData.testimonialsHeader, selectedTestimonialIds: allIds },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLandingData({
                            ...landingData,
                            testimonialsHeader: { ...landingData.testimonialsHeader, selectedTestimonialIds: [] },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Currently Selected:{" "}
                    <span className="text-violet-600 dark:text-violet-400 font-extrabold">
                      {(landingData.testimonialsHeader?.selectedTestimonialIds || []).length} Testimonials
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {availableTestimonials.map((t) => {
                      const selectedIds: string[] = landingData.testimonialsHeader?.selectedTestimonialIds || [];
                      const isChecked = selectedIds.includes(t.id);

                      return (
                        <label
                          key={t.id}
                          className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                            isChecked
                              ? "border-violet-500/60 bg-violet-50/50 dark:bg-violet-950/20"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0f19]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const nextIds = e.target.checked
                                ? [...selectedIds, t.id]
                                : selectedIds.filter((id) => id !== t.id);
                              setLandingData({
                                ...landingData,
                                testimonialsHeader: { ...landingData.testimonialsHeader, selectedTestimonialIds: nextIds },
                              });
                            }}
                            className="mt-0.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                                {t.name}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                {t.role}{t.company ? ` @ ${t.company}` : ''}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 italic line-clamp-2">
                              "{t.content}"
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* BLOG MANUAL SELECTOR */}
              {activeSectionId === "blog" && (
                <div className="md:col-span-2 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        Landing Page Manual Blog Selector ({availableBlogPosts.length} Available)
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Select specific blog articles below to feature on the homepage. If no articles are checked, the top 3 latest published blogs will be shown automatically.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const allIds = availableBlogPosts.map((b) => b.id || b.slug);
                          setLandingData({
                            ...landingData,
                            blogHeader: { ...landingData.blogHeader, selectedBlogIds: allIds },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLandingData({
                            ...landingData,
                            blogHeader: { ...landingData.blogHeader, selectedBlogIds: [] },
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    </div>
                  </div>

                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Currently Selected:{" "}
                    <span className="text-violet-600 dark:text-violet-400 font-extrabold">
                      {(landingData.blogHeader?.selectedBlogIds || []).length} Articles
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {availableBlogPosts.map((post) => {
                      const postId = post.id || post.slug;
                      const selectedIds: string[] = landingData.blogHeader?.selectedBlogIds || [];
                      const isChecked = selectedIds.includes(postId);
                      const postImg = post.imageUrl || post.image || post.coverImage;

                      return (
                        <label
                          key={postId}
                          className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                            isChecked
                              ? "border-violet-500/60 bg-violet-50/50 dark:bg-violet-950/20"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0f19]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const nextIds = e.target.checked
                                ? [...selectedIds, postId]
                                : selectedIds.filter((id) => id !== postId);
                              setLandingData({
                                ...landingData,
                                blogHeader: { ...landingData.blogHeader, selectedBlogIds: nextIds },
                              });
                            }}
                            className="mt-0.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500 shrink-0"
                          />
                          {postImg && (
                            <img
                              src={postImg}
                              alt={post.title}
                              className="h-12 w-16 object-cover rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-violet-100 dark:bg-slate-800 text-violet-600 dark:text-violet-300 mb-1">
                              {post.category || "Article"}
                            </span>
                            <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                              {post.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {post.excerpt}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW MODE B: CATALOG OVERVIEW GRID (SHOWS ALL 12 LANDING CONFIGURE BOXES)
  // =========================================================================
  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden space-y-6 text-slate-900 dark:text-white">
      {/* TOP HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-[#131927] border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layout className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h2 className="text-base font-extrabold tracking-tight">
              Landing Page Overview (12 Section Configure Boxes)
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click on any section card below to open its dedicated configurator workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto justify-end">
          {/* Segmented View Switcher */}
          <div className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800/90 p-1 border border-slate-200/80 dark:border-slate-700/60 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-white dark:bg-[#131927] text-violet-600 dark:text-violet-400 shadow-xs cursor-pointer"
            >
              <Grid className="h-3.5 w-3.5" />
              <span>Grid View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Split View</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLandingData(DEFAULT_LANDING_DATA)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveLandingConfig}
            className="px-4 sm:px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md shadow-violet-600/20 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>{isSaving ? "Saving..." : "Save All Configs"}</span>
          </button>
        </div>
      </div>

      {/* 12 LANDING CONFIGURE BOXES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {LANDING_SECTIONS_CATALOG.map((sec) => {
          const Icon = sec.icon;

          return (
            <div
              key={sec.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131927] p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-violet-400 hover:shadow-xl hover:shadow-violet-600/10"
            >
              <div>
                {/* Header Badge & Number */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-black text-violet-600 dark:text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md border border-violet-500/20">
                    #{sec.number}
                  </span>

                  <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60 flex items-center gap-1">
                    <Check className="h-3 w-3 text-emerald-500" />
                    <span>Active Live</span>
                  </span>
                </div>

                {/* Section Title & Icon */}
                <div className="flex items-start gap-3 mt-2">
                  <span className="p-2.5 rounded-xl bg-violet-50 dark:bg-slate-800 text-violet-600 dark:text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition-colors shrink-0">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors leading-snug">
                      {sec.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-3 leading-relaxed">
                      {sec.desc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Configure Section Button */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400">
                  {sec.badge}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSectionId(sec.id);
                    setViewMode("split");
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Configure Box</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}