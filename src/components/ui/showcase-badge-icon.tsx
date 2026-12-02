import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Sparkles,
  Zap,
  Shield,
  ShieldCheck,
  Bot,
  Cpu,
  Globe,
  Rocket,
  Cloud,
  Database,
  Brain,
  Lock,
  Award,
  Star,
  TrendingUp,
  Clock,
  Users,
  Heart,
  Code2,
  Layers,
  Server,
  CheckCircle2,
  Gauge,
  Terminal,
  Boxes,
} from "lucide-react";

/** Single source of truth for hero showcase badge icons (renderer + admin dropdown). */
export const SHOWCASE_BADGE_ICONS: Record<string, { label: string; Icon: LucideIcon }> = {
  activity: { label: "Activity / Uptime", Icon: Activity },
  sparkles: { label: "Sparkles / AI", Icon: Sparkles },
  zap: { label: "Zap / Fast", Icon: Zap },
  gauge: { label: "Gauge / Performance", Icon: Gauge },
  shield: { label: "Shield / Security", Icon: Shield },
  shieldcheck: { label: "Shield Check / Compliance", Icon: ShieldCheck },
  lock: { label: "Lock / Privacy", Icon: Lock },
  bot: { label: "Bot / AI Agent", Icon: Bot },
  brain: { label: "Brain / Intelligence", Icon: Brain },
  cpu: { label: "CPU / Hardware", Icon: Cpu },
  server: { label: "Server / Backend", Icon: Server },
  database: { label: "Database / RAG", Icon: Database },
  cloud: { label: "Cloud / Infrastructure", Icon: Cloud },
  globe: { label: "Globe / Worldwide", Icon: Globe },
  rocket: { label: "Rocket / Launch", Icon: Rocket },
  trendingup: { label: "Trending Up / Growth", Icon: TrendingUp },
  clock: { label: "Clock / Delivery Time", Icon: Clock },
  users: { label: "Users / Clients", Icon: Users },
  award: { label: "Award / Quality", Icon: Award },
  star: { label: "Star / Rating", Icon: Star },
  heart: { label: "Heart / Care", Icon: Heart },
  checkcircle: { label: "Check / Verified", Icon: CheckCircle2 },
  code: { label: "Code / Engineering", Icon: Code2 },
  layers: { label: "Layers / Architecture", Icon: Layers },
  boxes: { label: "Boxes / Modules", Icon: Boxes },
  terminal: { label: "Terminal / CLI", Icon: Terminal },
};

export function ShowcaseBadgeIcon({
  name,
  fallback = "sparkles",
  className,
}: {
  name?: string;
  fallback?: string;
  className?: string;
}) {
  const key = (name || "").toLowerCase().replace(/[\s_-]/g, "");
  const entry =
    SHOWCASE_BADGE_ICONS[key] ||
    SHOWCASE_BADGE_ICONS[fallback] ||
    SHOWCASE_BADGE_ICONS.sparkles;
  const Icon = entry.Icon;
  return <Icon className={className} aria-hidden="true" />;
}