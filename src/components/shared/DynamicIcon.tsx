import {
  Bot,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Layers,
  Megaphone,
  Monitor,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Workflow,
  Zap,
  type LucideProps,
} from "lucide-react";

const ICON_MAP = {
  Bot,
  Megaphone,
  Globe,
  Smartphone,
  Palette,
  Briefcase,
  Monitor,
  Sparkles,
  Cpu,
  TrendingUp,
  ShieldCheck,
  Layers,
  Code2,
  Workflow,
  Zap,
  CheckCircle2,
} as const;

export type AllowedIconName = keyof typeof ICON_MAP;

export const ALLOWED_ICON_NAMES = Object.keys(ICON_MAP) as AllowedIconName[];

export function DynamicIcon({
  name,
  ...props
}: { name: string } & LucideProps) {
  const IconComponent =
    ICON_MAP[name as AllowedIconName] ?? ICON_MAP.Sparkles;
  return <IconComponent {...props} />;
}
