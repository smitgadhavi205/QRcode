import {
  Briefcase,
  CalendarDays,
  Contact,
  Crosshair,
  Gamepad2,
  Globe,
  HandCoins,
  IndianRupee,
  Instagram,
  Link2,
  Mail,
  MessageSquareText,
  Music,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
  Youtube,
  type LucideIcon,
} from "lucide-react";

import { getTheme, type QrTemplate } from "@/lib/qr-config";
import { MiniQr } from "./mini-qr";
import { cn } from "@/lib/utils";

export const TEMPLATE_ICONS: Record<string, LucideIcon> = {
  custom: Globe,
  "rate-us": Star,
  "follow-us": Users,
  menu: UtensilsCrossed,
  "tip-jar": HandCoins,
  feedback: MessageSquareText,
  shop: ShoppingBag,
  newsletter: Mail,
  bgmi: Crosshair,
  "youtube-template": Youtube,
  "instagram-template": Instagram,
  gaming: Gamepad2,
  anime: Sparkles,
  portfolio: Briefcase,
  "business-card": Contact,
  payment: IndianRupee,
  music: Music,
  event: CalendarDays,
  "social-media": Link2,
};

export function templateIcon(id: string): LucideIcon {
  return TEMPLATE_ICONS[id] ?? Globe;
}

/** Decorative backdrop for a tile, tinted with the template's theme. */
export function tileBackdrop(themeId: string): string {
  const theme = getTheme(themeId);
  return `radial-gradient(circle at 72% 18%, ${theme.accent}59, transparent 62%), ${theme.background}`;
}

export function TemplateTile({
  template,
  onUse,
  className,
}: {
  template: QrTemplate;
  onUse: (id: string) => void;
  className?: string;
}) {
  const Icon = templateIcon(template.id);
  const theme = getTheme(template.themeId);

  return (
    <button
      type="button"
      onClick={() => onUse(template.id)}
      className={cn(
        "group overflow-hidden rounded-2xl border border-border bg-card text-left transition hover:border-primary/70 hover:shadow-[0_8px_30px_-12px_var(--color-primary)]",
        className,
      )}
    >
      <div
        className="relative flex h-36 items-center justify-center border-b border-border/40"
        style={{ background: tileBackdrop(template.themeId) }}
      >
        <MiniQr theme={theme} size={116} />
        <span
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/35 backdrop-blur"
          style={{ color: theme.accent }}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="flex flex-col gap-1 p-3.5">
        <span className="font-display text-sm font-semibold">{template.name}</span>
        <span className="line-clamp-2 text-xs text-muted-foreground">{template.tagline}</span>
        <span className="pt-1.5 text-xs font-medium text-primary opacity-0 transition group-hover:opacity-100">
          Use template →
        </span>
      </div>
    </button>
  );
}
