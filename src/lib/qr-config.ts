import type { CornerDotType, CornerSquareType, DotType, Options } from "qr-code-styling";
import type { ContentTypeId } from "./qr-content";

export { normalizeUrl } from "./qr-content";
export type { ContentTypeId, buildContentPayload } from "./qr-content";

export type QrGradient = {
  type: "linear" | "radial";
  /** Rotation in degrees. */
  rotation: number;
  stops: [string, string];
};

export type ThemeCategory = "gaming" | "social" | "anime" | "lifestyle" | "classic";

export interface QrStyleTheme {
  id: string;
  name: string;
  category: ThemeCategory;
  background: string;
  dots: string | QrGradient;
  cornerSquareType: CornerSquareType;
  cornerDotType: CornerDotType;
  /** Accent color used for UI hints, captions and frames. */
  accent: string;
}

const g = (a: string, b: string, rotation = 45): QrGradient => ({
  type: "linear",
  rotation,
  stops: [a, b],
});

export const THEME_CATEGORIES: { id: ThemeCategory; label: string }[] = [
  { id: "gaming", label: "Gaming" },
  { id: "social", label: "Social" },
  { id: "anime", label: "Anime" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "classic", label: "Classic" },
];

export const THEMES: QrStyleTheme[] = [
  // ── Gaming ──────────────────────────────────────────────────────────────
  {
    id: "bgmi",
    name: "BGMI Squad",
    category: "gaming",
    background: "#101010",
    dots: g("#fbbf24", "#d97706"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#f59e0b",
  },
  {
    id: "pubg",
    name: "PUBG Ground",
    category: "gaming",
    background: "#161616",
    dots: g("#f97316", "#facc15"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#f97316",
  },
  {
    id: "gaming-neon",
    name: "Gaming Neon",
    category: "gaming",
    background: "#09090b",
    dots: g("#a855f7", "#22d3ee"),
    cornerSquareType: "dot",
    cornerDotType: "dot",
    accent: "#a855f7",
  },
  {
    id: "valorant",
    name: "Valorant",
    category: "gaming",
    background: "#0f1014",
    dots: g("#ff4655", "#ff8a95"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#ff4655",
  },
  {
    id: "minecraft",
    name: "Minecraft",
    category: "gaming",
    background: "#1e2d1a",
    dots: g("#7bb661", "#4f7a3a"),
    cornerSquareType: "square",
    cornerDotType: "square",
    accent: "#7bb661",
  },
  {
    id: "playstation",
    name: "PlayStation",
    category: "gaming",
    background: "#050a1e",
    dots: g("#0070d1", "#00c3ff"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#0070d1",
  },
  {
    id: "ember",
    name: "Ember Glow",
    category: "gaming",
    background: "#171717",
    dots: g("#e85d3a", "#ffb199"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#e85d3a",
  },
  {
    id: "mint",
    name: "Neon Mint",
    category: "gaming",
    background: "#0d1b2a",
    dots: g("#2dd4a8", "#73ffb8"),
    cornerSquareType: "dot",
    cornerDotType: "dot",
    accent: "#2dd4a8",
  },
  // ── Social ──────────────────────────────────────────────────────────────
  {
    id: "instagram",
    name: "Instagram",
    category: "social",
    background: "#ffffff",
    dots: g("#e1306c", "#833ab4"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#e1306c",
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    category: "social",
    background: "#ffffff",
    dots: "#25d366",
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#128c7e",
  },
  {
    id: "youtube",
    name: "YouTube",
    category: "social",
    background: "#ffffff",
    dots: g("#ff0000", "#ff6b6b"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#dc2626",
  },
  {
    id: "discord",
    name: "Discord",
    category: "social",
    background: "#ffffff",
    dots: "#5865f2",
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#4752c4",
  },
  {
    id: "facebook",
    name: "Facebook",
    category: "social",
    background: "#ffffff",
    dots: "#1877f2",
    cornerSquareType: "square",
    cornerDotType: "square",
    accent: "#1877f2",
  },
  {
    id: "snapchat",
    name: "Snapchat",
    category: "social",
    background: "#fffc00",
    dots: "#111111",
    cornerSquareType: "dot",
    cornerDotType: "dot",
    accent: "#b38f00",
  },
  {
    id: "telegram",
    name: "Telegram",
    category: "social",
    background: "#ffffff",
    dots: g("#2aabee", "#229ed9"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#229ed9",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    category: "social",
    background: "#ffffff",
    dots: "#0a66c2",
    cornerSquareType: "square",
    cornerDotType: "square",
    accent: "#0a66c2",
  },
  {
    id: "sky",
    name: "Sky Dots",
    category: "social",
    background: "#ffffff",
    dots: "#2563eb",
    cornerSquareType: "square",
    cornerDotType: "dot",
    accent: "#2563eb",
  },
  // ── Anime ───────────────────────────────────────────────────────────────
  {
    id: "anime",
    name: "Anime Glow",
    category: "anime",
    background: "#0f0a1e",
    dots: g("#ff7eb3", "#a78bfa"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#ff7eb3",
  },
  {
    id: "manga",
    name: "Manga Ink",
    category: "anime",
    background: "#ffffff",
    dots: "#1f2937",
    cornerSquareType: "square",
    cornerDotType: "square",
    accent: "#dc2626",
  },
  {
    id: "naruto",
    name: "Naruto",
    category: "anime",
    background: "#fff7e6",
    dots: g("#ff8c00", "#ffb347"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#ff8c00",
  },
  {
    id: "japanese",
    name: "Japan Aesthetic",
    category: "anime",
    background: "#fdf3f4",
    dots: "#bc002d",
    cornerSquareType: "classy",
    cornerDotType: "classy",
    accent: "#bc002d",
  },
  // ── Lifestyle ───────────────────────────────────────────────────────────
  {
    id: "music",
    name: "Music Wave",
    category: "lifestyle",
    background: "#13091f",
    dots: g("#8b5cf6", "#ec4899"),
    cornerSquareType: "dot",
    cornerDotType: "dot",
    accent: "#8b5cf6",
  },
  {
    id: "spotify",
    name: "Spotify",
    category: "lifestyle",
    background: "#ffffff",
    dots: "#1db954",
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#1db954",
  },
  {
    id: "forest",
    name: "Nature",
    category: "lifestyle",
    background: "#f6f8f4",
    dots: "#2d5a3d",
    cornerSquareType: "classy-rounded",
    cornerDotType: "classy",
    accent: "#2d5a3d",
  },
  {
    id: "travel",
    name: "Travel",
    category: "lifestyle",
    background: "#f2f9fc",
    dots: g("#0ea5e9", "#0369a1"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#0369a1",
  },
  {
    id: "photography",
    name: "Photography",
    category: "lifestyle",
    background: "#111111",
    dots: g("#fafafa", "#a3a3a3"),
    cornerSquareType: "square",
    cornerDotType: "square",
    accent: "#fafafa",
  },
  {
    id: "sports",
    name: "Sports",
    category: "lifestyle",
    background: "#ffffff",
    dots: g("#f97316", "#dc2626"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#dc2626",
  },
  {
    id: "sunset",
    name: "Sunset Blaze",
    category: "lifestyle",
    background: "#fffaf7",
    dots: g("#ff6b35", "#e84393"),
    cornerSquareType: "rounded",
    cornerDotType: "dot",
    accent: "#ff6b35",
  },
  {
    id: "ocean",
    name: "Ocean Deep",
    category: "lifestyle",
    background: "#f4f9fb",
    dots: g("#0c2340", "#2d8a9e"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "square",
    accent: "#1a4a6e",
  },
  {
    id: "midnight",
    name: "Midnight Indigo",
    category: "lifestyle",
    background: "#0a0a1a",
    dots: g("#4f46e5", "#a78bfa"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#818cf8",
  },
  {
    id: "clay",
    name: "Burnt Clay",
    category: "lifestyle",
    background: "#faf6f2",
    dots: g("#a0522d", "#cd7f32"),
    cornerSquareType: "classy",
    cornerDotType: "classy",
    accent: "#a0522d",
  },
  // ── Classic ─────────────────────────────────────────────────────────────
  {
    id: "classic",
    name: "Minimal Black",
    category: "classic",
    background: "#ffffff",
    dots: "#111827",
    cornerSquareType: "square",
    cornerDotType: "square",
    accent: "#111827",
  },
  {
    id: "mono-round",
    name: "Rounded Mono",
    category: "classic",
    background: "#ffffff",
    dots: "#111827",
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#111827",
  },
  {
    id: "charcoal-dots",
    name: "Charcoal Dots",
    category: "classic",
    background: "#f5f5f5",
    dots: "#1a1a1a",
    cornerSquareType: "dot",
    cornerDotType: "dot",
    accent: "#1a1a1a",
  },
  {
    id: "white",
    name: "White Classic",
    category: "classic",
    background: "#ffffff",
    dots: "#000000",
    cornerSquareType: "square",
    cornerDotType: "square",
    accent: "#000000",
  },
  {
    id: "gold-noir",
    name: "Luxury Gold",
    category: "classic",
    background: "#0d0d0d",
    dots: g("#c9a84c", "#f0d78c"),
    cornerSquareType: "classy",
    cornerDotType: "classy",
    accent: "#c9a84c",
  },
  {
    id: "candy",
    name: "Pastel",
    category: "classic",
    background: "#fef0f5",
    dots: g("#e88aab", "#9b72cf"),
    cornerSquareType: "extra-rounded",
    cornerDotType: "dot",
    accent: "#e88aab",
  },
  {
    id: "retro",
    name: "Retro",
    category: "classic",
    background: "#f4e8d0",
    dots: g("#d97706", "#b45309"),
    cornerSquareType: "classy",
    cornerDotType: "classy",
    accent: "#b45309",
  },
  {
    id: "vintage",
    name: "Vintage",
    category: "classic",
    background: "#efe6d5",
    dots: "#57534e",
    cornerSquareType: "classy",
    cornerDotType: "classy",
    accent: "#78716c",
  },
  {
    id: "dark-academia",
    name: "Dark Academia",
    category: "classic",
    background: "#1c1917",
    dots: g("#d6c8a8", "#a89468"),
    cornerSquareType: "classy-rounded",
    cornerDotType: "classy",
    accent: "#d6c8a8",
  },
];

export function getTheme(id: string): QrStyleTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]!;
}

export function dotsColor(theme: QrStyleTheme): string {
  return typeof theme.dots === "string" ? theme.dots : theme.dots.stops[0];
}

/** Solid swatch background for theme cards. */
export function themeSwatch(theme: QrStyleTheme): string {
  if (typeof theme.dots === "string") return theme.dots;
  const [from, to] = theme.dots.stops;
  return `linear-gradient(135deg, ${from}, ${to})`;
}

// ── Frames ────────────────────────────────────────────────────────────────

export type FrameId = "none" | "classic" | "rounded" | "scanme" | "minimal" | "business";

export interface FrameDef {
  id: FrameId;
  name: string;
  description: string;
}

export const FRAMES: FrameDef[] = [
  { id: "none", name: "None", description: "Just the code" },
  { id: "classic", name: "Classic", description: "Thin border" },
  { id: "rounded", name: "Rounded", description: "Soft border" },
  { id: "scanme", name: "Scan Me", description: "“Scan me” pill" },
  { id: "minimal", name: "Minimal", description: "Extra breathing room" },
  { id: "business", name: "Business", description: "Label strip below" },
];

export function getFrame(id: string): FrameDef {
  return FRAMES.find((f) => f.id === id) ?? FRAMES[0]!;
}

// ── Patterns & eye styles ────────────────────────────────────────────────

export const PATTERNS: { id: DotType; name: string }[] = [
  { id: "square", name: "Square" },
  { id: "rounded", name: "Rounded" },
  { id: "dots", name: "Dots" },
  { id: "classy", name: "Classy" },
  { id: "classy-rounded", name: "Classy Round" },
  { id: "extra-rounded", name: "Extra Round" },
];

export const EYE_STYLES: { id: CornerSquareType; name: string }[] = [
  { id: "square", name: "Square" },
  { id: "extra-rounded", name: "Rounded" },
  { id: "dot", name: "Circle" },
  { id: "classy", name: "Classy" },
];

export const EYE_DOT_STYLES: { id: CornerDotType; name: string }[] = [
  { id: "square", name: "Square" },
  { id: "dot", name: "Circle" },
  { id: "rounded", name: "Rounded" },
  { id: "classy", name: "Classy" },
];

// ── Design model ─────────────────────────────────────────────────────────

export interface QrLogoConfig {
  url: string | null;
  name: string | null;
  /** Fraction of the QR width the logo occupies (0.15–0.45). */
  size: number;
  /** Quiet space around the logo, in module units. */
  margin: number;
  background: "none" | "circle" | "rounded";
}

export interface QrBackgroundImageConfig {
  url: string | null;
  name: string | null;
  /** 0–100 (%). */
  opacity: number;
}

export interface QrCaptionConfig {
  text: string;
  /** Caption size at a 1024px reference width. */
  size: number;
  color: string;
  align: "left" | "center" | "right";
  font: "display" | "sans";
  uppercase: boolean;
}

export interface QrPosterDesign {
  artworkId?: string | null;
  title: string;
  subtitle: string;
  cta: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  backgroundImage: {
    url: string | null;
    name: string | null;
    opacity: number;
  };
}

export interface QrDesign {
  themeId: string;
  fgColor: string;
  bgColor: string;
  transparentBg: boolean;
  gradientEnabled: boolean;
  gradientTo: string;
  gradientRotation: number;
  pattern: DotType;
  cornerSquareType: CornerSquareType;
  cornerSquareColor: string;
  cornerDotType: CornerDotType;
  cornerDotColor: string;
  frame: FrameId;
  /** QR quiet zone, in module units. */
  margin: number;
  logo: QrLogoConfig;
  bgImage: QrBackgroundImageConfig;
  caption: QrCaptionConfig;
}

/** A fresh design that mirrors a theme's identity. Uploaded images carry over. */
export function designForTheme(
  theme: QrStyleTheme,
  previous?: Pick<QrDesign, "logo" | "bgImage" | "caption">,
): QrDesign {
  const fg = dotsColor(theme);
  return {
    themeId: theme.id,
    fgColor: fg,
    bgColor: theme.background,
    transparentBg: false,
    gradientEnabled: typeof theme.dots !== "string",
    gradientTo: typeof theme.dots === "string" ? fg : theme.dots.stops[1],
    gradientRotation: 45,
    pattern: "rounded",
    cornerSquareType: theme.cornerSquareType,
    cornerSquareColor: typeof theme.dots === "string" ? theme.dots : theme.dots.stops[0],
    cornerDotType: theme.cornerDotType,
    cornerDotColor: typeof theme.dots === "string" ? theme.dots : theme.dots.stops[1],
    frame: "none",
    margin: 14,
    logo: previous?.logo ?? { url: null, name: null, size: 0.4, margin: 6, background: "none" },
    bgImage: previous?.bgImage ?? { url: null, name: null, opacity: 30 },
    caption: previous?.caption
      ? { ...previous.caption, color: theme.accent }
      : {
          text: "",
          size: 54,
          color: theme.accent,
          align: "center",
          font: "display",
          uppercase: true,
        },
  };
}

export const DEFAULT_THEME = getTheme("classic");

export function defaultDesign(): QrDesign {
  return designForTheme(DEFAULT_THEME);
}

export function getContrastingTextColor(hex: string): string {
  const normalized = hex.replace("#", "");
  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((part) => `${part}${part}`)
          .join("")
      : normalized;
  if (!/^[\da-fA-F]{6}$/.test(expanded)) return "#ffffff";
  const channels = [0, 2, 4].map(
    (offset) => Number.parseInt(expanded.slice(offset, offset + 2), 16) / 255,
  );
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  const luminance =
    0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
  return luminance > 0.42 ? "#171717" : "#ffffff";
}

const POSTER_COPY: Record<ThemeCategory, Pick<QrPosterDesign, "title" | "subtitle" | "cta">> = {
  gaming: {
    title: "FIND YOUR SQUAD",
    subtitle: "Good games start with a great team.",
    cta: "SCAN TO JOIN",
  },
  social: {
    title: "LET'S CONNECT",
    subtitle: "Follow along for fresh updates and stories.",
    cta: "SCAN TO FOLLOW",
  },
  anime: {
    title: "STEP INTO THE STORY",
    subtitle: "Find your next favorite world, one scan away.",
    cta: "SCAN TO EXPLORE",
  },
  lifestyle: {
    title: "DISCOVER SOMETHING NEW",
    subtitle: "A little inspiration is just one scan away.",
    cta: "SCAN TO DISCOVER",
  },
  classic: {
    title: "A SPECIAL OFFER FOR YOU",
    subtitle: "Scan to see what's waiting.",
    cta: "SCAN TO CLAIM",
  },
};

export function posterForTheme(theme: QrStyleTheme, previous?: QrPosterDesign): QrPosterDesign {
  return {
    artworkId: previous?.artworkId ?? null,
    ...POSTER_COPY[theme.category],
    backgroundColor: theme.background,
    textColor: getContrastingTextColor(theme.background),
    accentColor: theme.accent,
    backgroundImage: previous?.backgroundImage ?? { url: null, name: null, opacity: 32 },
  };
}

// ── Templates ────────────────────────────────────────────────────────────

export type TemplateCategory = "gaming" | "social" | "anime" | "business" | "lifestyle";

export interface QrTemplate {
  id: string;
  name: string;
  tagline: string;
  category: TemplateCategory;
  contentType: ContentTypeId;
  /** Pre-filled content values for this template. */
  values: Record<string, string>;
  themeId: string;
  /** Caption printed above the QR. Empty = none. */
  caption: string;
  showInGallery: boolean;
}

export const TEMPLATE_CATEGORIES: { id: TemplateCategory; label: string }[] = [
  { id: "gaming", label: "Gaming" },
  { id: "social", label: "Social" },
  { id: "anime", label: "Anime" },
  { id: "business", label: "Business" },
  { id: "lifestyle", label: "Lifestyle" },
];

export const TEMPLATES: QrTemplate[] = [
  {
    id: "custom",
    name: "Website Link",
    tagline: "Any URL, any style",
    category: "lifestyle",
    contentType: "url",
    values: {},
    themeId: "classic",
    caption: "",
    showInGallery: false,
  },
  {
    id: "rate-us",
    name: "Rate Us",
    tagline: "Send happy customers straight to your review page",
    category: "business",
    contentType: "url",
    values: { url: "https://g.page/r/your-business/review" },
    themeId: "gold-noir",
    caption: "SCAN TO RATE US",
    showInGallery: true,
  },
  {
    id: "follow-us",
    name: "Follow Us",
    tagline: "Grow your audience on any social platform",
    category: "social",
    contentType: "url",
    values: { url: "https://instagram.com/yourhandle" },
    themeId: "midnight",
    caption: "FOLLOW US",
    showInGallery: true,
  },
  {
    id: "menu",
    name: "Restaurant Menu",
    tagline: "A digital menu on every table",
    category: "business",
    contentType: "url",
    values: { url: "https://yourrestaurant.com/menu" },
    themeId: "ember",
    caption: "SCAN FOR MENU",
    showInGallery: true,
  },
  {
    id: "tip-jar",
    name: "Tip Jar",
    tagline: "Collect tips and payments on the spot",
    category: "business",
    contentType: "url",
    values: { url: "https://paypal.me/yourhandle" },
    themeId: "mint",
    caption: "SCAN TO TIP",
    showInGallery: true,
  },
  {
    id: "feedback",
    name: "Feedback Form",
    tagline: "Hear from customers in one scan",
    category: "business",
    contentType: "url",
    values: { url: "https://forms.example.com/feedback" },
    themeId: "ocean",
    caption: "SHARE FEEDBACK",
    showInGallery: true,
  },
  {
    id: "shop",
    name: "Shop & Portfolio",
    tagline: "Put your storefront in their pocket",
    category: "business",
    contentType: "url",
    values: { url: "https://yourshop.com" },
    themeId: "sunset",
    caption: "SCAN TO SHOP",
    showInGallery: true,
  },
  {
    id: "newsletter",
    name: "Newsletter",
    tagline: "Turn passersby into subscribers",
    category: "business",
    contentType: "url",
    values: { url: "https://yourblog.com/subscribe" },
    themeId: "candy",
    caption: "JOIN OUR LIST",
    showInGallery: true,
  },
  {
    id: "bgmi",
    name: "BGMI Squad",
    tagline: "Battle-royale branding for your squad profile",
    category: "gaming",
    contentType: "url",
    values: { url: "https://youtube.com/@yourclan" },
    themeId: "bgmi",
    caption: "ADD ME IN GAME",
    showInGallery: true,
  },
  {
    id: "youtube-template",
    name: "YouTube",
    tagline: "One scan to subscribe to your channel",
    category: "social",
    contentType: "youtube",
    values: { handle: "@yourchannel" },
    themeId: "youtube",
    caption: "WATCH NOW",
    showInGallery: true,
  },
  {
    id: "instagram-template",
    name: "Instagram",
    tagline: "Grow followers with a scan",
    category: "social",
    contentType: "instagram",
    values: { handle: "@yourhandle" },
    themeId: "instagram",
    caption: "FOLLOW US",
    showInGallery: true,
  },
  {
    id: "gaming",
    name: "Gaming Hub",
    tagline: "Neon style for streamers and clans",
    category: "gaming",
    contentType: "url",
    values: { url: "https://twitch.tv/yourhandle" },
    themeId: "gaming-neon",
    caption: "GAME WITH ME",
    showInGallery: true,
  },
  {
    id: "anime",
    name: "Anime Hub",
    tagline: "For fan pages, clubs and watchlists",
    category: "anime",
    contentType: "url",
    values: { url: "https://myanimelist.net/profile/yourhandle" },
    themeId: "anime",
    caption: "ENTER THE HUB",
    showInGallery: true,
  },
  {
    id: "portfolio",
    name: "Portfolio",
    tagline: "Your work, one scan away",
    category: "lifestyle",
    contentType: "url",
    values: { url: "https://yourname.dev" },
    themeId: "photography",
    caption: "MY WORK",
    showInGallery: true,
  },
  {
    id: "business-card",
    name: "Business Card",
    tagline: "A vCard that saves you to their phone",
    category: "business",
    contentType: "vcard",
    values: {
      fullName: "Aarav Sharma",
      organization: "Sharma Designs",
      phone: "+91 98765 43210",
      email: "aarav@example.com",
      website: "https://sharmadesigns.in",
    },
    themeId: "dark-academia",
    caption: "SAVE MY CONTACT",
    showInGallery: true,
  },
  {
    id: "payment",
    name: "Payment",
    tagline: "Any UPI app opens a payment to you",
    category: "business",
    contentType: "upi",
    values: { upiId: "yourname@okhdfcbank", payeeName: "Your Name", amount: "" },
    themeId: "mint",
    caption: "SCAN TO PAY",
    showInGallery: true,
  },
  {
    id: "music",
    name: "Music",
    tagline: "Send listeners to your latest track",
    category: "lifestyle",
    contentType: "url",
    values: { url: "https://open.spotify.com/artist/yourartist" },
    themeId: "spotify",
    caption: "LISTEN NOW",
    showInGallery: true,
  },
  {
    id: "event",
    name: "Event",
    tagline: "Details, tickets and maps in one scan",
    category: "lifestyle",
    contentType: "url",
    values: { url: "https://events.example.com/launch-night" },
    themeId: "telegram",
    caption: "EVENT INFO",
    showInGallery: true,
  },
  {
    id: "social-media",
    name: "Social Media",
    tagline: "A link-in-bio for everything you do",
    category: "social",
    contentType: "url",
    values: { url: "https://bio.link/yourhandle" },
    themeId: "midnight",
    caption: "ALL MY LINKS",
    showInGallery: true,
  },
];

export function getTemplate(id: string): QrTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]!;
}

// ── QR options builder ───────────────────────────────────────────────────

export interface BuildQrOptionsInput {
  data: string;
  design: QrDesign;
  size?: number;
  margin?: number;
  /** Force a transparent background (used for exports and bg-image mode). */
  forceTransparent?: boolean;
}

function gradientToColorStops(
  gradient: QrGradient,
): NonNullable<NonNullable<Options["dotsOptions"]>["gradient"]> {
  return {
    type: gradient.type,
    rotation: (gradient.rotation * Math.PI) / 180,
    colorStops: [
      { offset: 0, color: gradient.stops[0] },
      { offset: 1, color: gradient.stops[1] },
    ],
  };
}

export function buildQrOptions({
  data,
  design,
  size = 1024,
  margin,
  forceTransparent,
}: BuildQrOptionsInput): Options {
  const theme = getTheme(design.themeId);
  const dotsGradient: NonNullable<NonNullable<Options["dotsOptions"]>["gradient"]> | undefined =
    design.gradientEnabled
      ? gradientToColorStops({
          type: "linear",
          rotation: design.gradientRotation,
          stops: [design.fgColor, design.gradientTo],
        })
      : undefined;
  const transparent = forceTransparent || design.transparentBg || Boolean(design.bgImage.url);
  const logoUrl = design.logo.url ?? undefined;

  return {
    width: size,
    height: size,
    type: "canvas",
    data,
    margin: margin ?? design.margin,
    ...(logoUrl ? { image: logoUrl } : {}),
    qrOptions: { errorCorrectionLevel: logoUrl ? "H" : "M" },
    backgroundOptions: { color: transparent ? "transparent" : design.bgColor },
    dotsOptions: dotsGradient
      ? { type: design.pattern, gradient: dotsGradient }
      : { type: design.pattern, color: design.fgColor },
    cornersSquareOptions: {
      type: design.cornerSquareType,
      color: design.cornerSquareColor || dotsColor(theme),
    },
    cornersDotOptions: {
      type: design.cornerDotType,
      color: design.cornerDotColor || dotsColor(theme),
    },
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: design.logo.size,
      margin: design.logo.margin,
      crossOrigin: "anonymous",
    },
  };
}
