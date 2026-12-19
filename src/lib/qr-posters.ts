import type { QrDesign } from "./qr-config";
import scanMePosters from "./scan-me-posters.json";
import gamingPosters from "./gaming-posters.json";
import urbanPosters from "./urban-posters.json";
import featuredPosters from "./featured-posters.json";
import classicCinemaPosters from "./classic-cinema-posters.json";

export interface PosterArtwork {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  category?: string;
  /** Source crop for artwork stored in a shared image atlas. */
  crop?: {
    x: number;
    y: number;
    width: number;
    height: number;
    sourceWidth: number;
    sourceHeight: number;
  };
  /** Opaque replacement square, including a quiet zone, in source pixels. */
  qr: { x: number; y: number; size: number };
}

export const SCAN_ME_POSTERS: PosterArtwork[] = scanMePosters;
export const GAMING_POSTERS: PosterArtwork[] = gamingPosters;
export const URBAN_POSTERS: PosterArtwork[] = urbanPosters;

export const NEON_POSTER_ARTWORKS: PosterArtwork[] = [
  { name: "Neon City", column: 0, row: 0 },
  { name: "Sunset Beach", column: 1, row: 0 },
  { name: "Tech Core", column: 0, row: 1 },
  { name: "Minimal Mono", column: 1, row: 1 },
  { name: "Gaming Pixel", column: 0, row: 2 },
  { name: "Nature Leaf", column: 1, row: 2 },
  { name: "GTA-Inspired", column: 0, row: 0 },
  { name: "Minimal", column: 1, row: 1 },
  { name: "Tropical Beach", column: 1, row: 0 },
  { name: "Futuristic Cyber", column: 0, row: 1 },
].map((item) => ({
  id: `neon-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  name: item.name,
  src: "/neon-gallery-atlas.webp",
  category: "Neon Studio",
  width: 418,
  height: 418,
  crop: {
    x: item.column * 627 + 104,
    y: item.row * 418,
    width: 418,
    height: 418,
    sourceWidth: 1254,
    sourceHeight: 1254,
  },
  qr: { x: 84, y: 84, size: 250 },
}));

export const POSTER_ARTWORKS: PosterArtwork[] = [
  ...SCAN_ME_POSTERS,
  ...GAMING_POSTERS,
  ...URBAN_POSTERS,
  ...featuredPosters,
  ...classicCinemaPosters,
  {
    id: "italian-dining",
    name: "Italian Dining",
    src: "/posters/italian-dining.webp",
    width: 941,
    height: 1672,
    qr: { x: 189, y: 531, size: 562 },
  },
  {
    id: "lavender-skincare",
    name: "Lavender Skincare",
    src: "/posters/lavender-skincare.webp",
    width: 941,
    height: 1672,
    qr: { x: 218, y: 646, size: 503 },
  },
  {
    id: "emerald-jewellery",
    name: "Emerald Jewellery",
    src: "/posters/emerald-jewellery.webp",
    width: 941,
    height: 1672,
    qr: { x: 187, y: 666, size: 567 },
  },
  {
    id: "rose-gold-jewellery",
    name: "Rose Gold Jewellery",
    src: "/posters/rose-gold-jewellery.webp",
    width: 941,
    height: 1672,
    qr: { x: 168, y: 532, size: 607 },
  },
  {
    id: "indian-dining",
    name: "Indian Dining",
    src: "/posters/indian-dining.webp",
    width: 941,
    height: 1672,
    qr: { x: 197, y: 577, size: 546 },
  },
  {
    id: "wellness-clinic",
    name: "Wellness Clinic",
    src: "/posters/wellness-clinic.webp",
    width: 941,
    height: 1672,
    qr: { x: 188, y: 633, size: 565 },
  },
  {
    id: "elegant-salon",
    name: "Elegant Salon",
    src: "/posters/elegant-salon.webp",
    width: 941,
    height: 1672,
    qr: { x: 213, y: 654, size: 516 },
  },
  {
    id: "hospital-care",
    name: "Hospital Care",
    src: "/posters/hospital-care.webp",
    width: 941,
    height: 1672,
    qr: { x: 177, y: 609, size: 590 },
  },
  {
    id: "fruit-shop",
    name: "Fruit Shop",
    src: "/posters/fruit-shop.webp",
    width: 941,
    height: 1672,
    qr: { x: 184, y: 514, size: 574 },
  },
  {
    id: "vintage-barber",
    name: "Vintage Barber",
    src: "/posters/vintage-barber.webp",
    width: 941,
    height: 1672,
    qr: { x: 205, y: 570, size: 530 },
  },
];

const preloadedPosters = new Set<string>();

/** Returns the lightweight gallery thumbnail path for standalone poster artworks. */
export function getPosterThumbSrc(artwork: PosterArtwork): string {
  if (!artwork.crop && artwork.src.startsWith("/posters/")) {
    return artwork.src.replace("/posters/", "/posters/thumbs/");
  }
  return artwork.src;
}

/** Warms the browser image cache for a poster so editor/export switches stay instant. */
export function preloadPosterImage(src?: string | null): void {
  if (!src || typeof Image === "undefined" || preloadedPosters.has(src)) return;
  preloadedPosters.add(src);
  const img = new Image();
  img.decoding = "async";
  img.src = src;
}

export function getPosterArtwork(id?: string | null): PosterArtwork | null {
  return (
    POSTER_ARTWORKS.find((poster) => poster.id === id) ??
    NEON_POSTER_ARTWORKS.find((poster) => poster.id === id) ??
    null
  );
}

/** Always cover the printed demo code completely, even with transparent QR designs. */
export function designForPosterQr(design: QrDesign, size = 1024): QrDesign {
  return {
    ...design,
    transparentBg: false,
    margin: Math.max(Math.ceil(size * 0.13), (design.margin * size) / 1024),
    bgImage: { url: null, name: null, opacity: 0 },
  };
}
