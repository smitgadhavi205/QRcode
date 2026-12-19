import { matchesSearch } from "@/lib/search";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  Check,
  Compass,
  Diamond,
  Eye,
  Film,
  Flower2,
  Gamepad2,
  Grid2X2,
  Landmark,
  Leaf,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trophy,
  WandSparkles,
  Zap,
} from "lucide-react";
import { useStudio } from "./studio-context";
import { QrPreview } from "./qr-preview";
import { ImageUploader } from "./image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildQrOptions, PATTERNS } from "@/lib/qr-config";
import {
  designForPosterQr,
  getPosterArtwork,
  getPosterThumbSrc,
  POSTER_ARTWORKS,
  preloadPosterImage,
  SCAN_ME_POSTERS,
} from "@/lib/qr-posters";
import { cn } from "@/lib/utils";

const categories = [
  { name: "All styles", icon: Grid2X2 },
  { name: "Gaming", icon: Gamepad2 },
  { name: "Cricket", icon: Trophy },
  { name: "Cinema", icon: Film },
  { name: "Adventure", icon: Compass },
  { name: "Urban", icon: Building2 },
  { name: "Botanical", icon: Leaf },
  { name: "Luxury", icon: Diamond },
  { name: "Vintage", icon: Sparkles },
  { name: "Minimal", icon: Grid2X2 },
  { name: "Architecture", icon: Landmark },
  { name: "Wedding", icon: Flower2 },
  { name: "Business", icon: Smartphone },
];

export function ThemeStudio() {
  const studio = useStudio();
  const [category, setCategory] = useState("All styles");
  const [query, setQuery] = useState("");
  const artwork = getPosterArtwork(studio.poster.artworkId) ?? SCAN_ME_POSTERS[0]!;
  const poster = { ...studio.poster, artworkId: artwork.id };
  useEffect(() => {
    preloadPosterImage(artwork.src);
  }, [artwork.src]);
  const options = useMemo(
    () =>
      studio.encoded
        ? buildQrOptions({
            data: studio.encoded,
            design: designForPosterQr(studio.design),
            size: 1024,
          })
        : null,
    [studio.encoded, studio.design],
  );
  const filtered = POSTER_ARTWORKS.filter(
    (item) =>
      (category === "All styles" || (item.category ?? "Business") === category) &&
      matchesSearch(`${item.name} ${item.category ?? "Business"} ${item.id}`, query),
  );
  const updateColor = (color: string) =>
    studio.setDesign((current) => ({
      ...current,
      fgColor: color,
      cornerSquareColor: color,
      cornerDotColor: color,
      gradientEnabled: false,
    }));

  return (
    <section className="theme-studio" aria-label="QR Code Theme Studio">
      <aside className="studio-sidebar">
        <p className="mb-5 px-4 text-[10px] font-semibold tracking-[0.24em] text-muted-foreground">
          EXPLORE THE COLLECTION
        </p>
        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Poster styles">
          {categories.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
              className={cn("studio-category", category === name && "is-active")}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {name}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden rounded-2xl border border-primary/30 bg-primary/5 p-5 lg:block">
          <Sparkles className="mb-3 h-7 w-7 text-primary" />
          <p className="font-display font-semibold">Made to stand out.</p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Your link, beautifully framed. Explore Scan Me designs and BGMI gaming posters.
          </p>
          <Link
            to="/templates"
            className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary"
          >
            Explore templates <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="studio-heading">
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[0.25em] text-primary">
              YOUR NEXT CONNECTION STARTS HERE
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
              <Sparkles className="mr-2 inline h-7 w-7 text-primary" />
              QR Code Theme Studio
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Beautiful posters. Your QR code. A style for every occasion.
            </p>
          </div>
          <p className="studio-handwriting hidden xl:block">
            Make it
            <br />
            <span className="ml-5">stand out!</span>
          </p>
        </div>
        <div className="studio-workspace">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display font-semibold">
                <Sparkles className="h-4 w-4 text-primary" />
                {category === "All styles" ? "Poster collection" : category}
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                  {filtered.length}
                </span>
              </h2>
              <Link to="/templates" className="text-xs text-muted-foreground hover:text-primary">
                View all →
              </Link>
            </div>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                aria-label="Search poster styles"
                placeholder="Find your style…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="bg-card/60 pl-9"
              />
            </div>
            <div className="studio-gallery">
              {filtered.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={artwork.id === item.id}
                  aria-label={`Use ${item.name} poster`}
                  onClick={() =>
                    studio.setPoster((current) => ({ ...current, artworkId: item.id }))
                  }
                  onMouseEnter={() => preloadPosterImage(item.src)}
                  onFocus={() => preloadPosterImage(item.src)}
                  onPointerDown={() => preloadPosterImage(item.src)}
                  className={cn("studio-poster-card", artwork.id === item.id && "is-selected")}
                >
                  <div className="relative overflow-hidden bg-muted/30">
                    <img
                      src={getPosterThumbSrc(item)}
                      alt={`${item.name} poster`}
                      width={item.crop ? item.width : 360}
                      height={item.crop ? item.height : 640}
                      loading={index < 6 ? "eager" : "lazy"}
                      decoding="async"
                      fetchPriority={index < 6 ? "high" : "auto"}
                      className="aspect-[941/1672] w-full object-cover transition-transform duration-300"
                    />
                    {artwork.id === item.id && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <span className="flex min-h-12 items-center gap-2 px-3 py-2 text-left text-xs">
                    <Diamond className="h-3 w-3 shrink-0 text-primary" />
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
            {!filtered.length && (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No styles match. Try another search or category.
              </p>
            )}
          </div>

          <section className="studio-panel self-start" aria-label="Customize QR">
            <h2 className="mb-6 flex items-center gap-2 font-display font-semibold">
              <WandSparkles className="h-5 w-5 text-primary" />
              Customize QR
            </h2>
            {studio.contentType === "url" ? (
              <label className="flex flex-col gap-2 text-sm font-medium">
                Enter your link
                <Input
                  value={studio.values["url"] ?? ""}
                  onChange={(event) =>
                    studio.setValues((current) => ({ ...current, url: event.target.value }))
                  }
                  placeholder="https://example.com"
                  className="bg-background/50 font-normal"
                />
              </label>
            ) : (
              <div className="text-sm">
                <p className="mb-2 text-muted-foreground">
                  Using your saved {studio.contentType} content.
                </p>
                <Button variant="outline" onClick={() => studio.selectContentType("url")}>
                  Use a link instead
                </Button>
              </div>
            )}
            {studio.payloadError && (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {studio.payloadError}
              </p>
            )}
            <fieldset className="mt-6">
              <legend className="mb-3 text-sm font-medium">QR style</legend>
              <div className="grid grid-cols-3 gap-2">
                {PATTERNS.map((pattern) => (
                  <button
                    key={pattern.id}
                    type="button"
                    aria-pressed={studio.design.pattern === pattern.id}
                    onClick={() =>
                      studio.setDesign((current) => ({ ...current, pattern: pattern.id }))
                    }
                    className={cn(
                      "rounded-lg border px-2 py-3 text-xs transition hover:border-primary",
                      studio.design.pattern === pattern.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background/40",
                    )}
                  >
                    {pattern.name}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="mt-6">
              <legend className="mb-3 text-sm font-medium">Colors</legend>
              <div className="flex items-center gap-3">
                {["#000000", "#173b2c", "#4a174f", "#142b59"].map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Use ${color} QR color`}
                    aria-pressed={studio.design.fgColor === color}
                    onClick={() => updateColor(color)}
                    style={{ background: color }}
                    className={cn(
                      "h-8 w-8 rounded-full border-2 border-white/40 ring-offset-2 ring-offset-card",
                      studio.design.fgColor === color && "ring-2 ring-primary",
                    )}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Custom QR color"
                  value={studio.design.fgColor}
                  onChange={(event) => updateColor(event.target.value)}
                  className="h-8 w-8 cursor-pointer rounded border border-border bg-transparent"
                />
              </div>
            </fieldset>
            <div className="mt-6 border-t border-border pt-5">
              <ImageUploader
                design={studio.design}
                onChange={(next) => studio.setDesign((current) => ({ ...current, ...next }))}
                artworkMode
              />
            </div>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              Changes appear instantly. Download your finished poster from the preview.
            </p>
            <Button variant="outline" className="mt-4 w-full" asChild>
              <Link to="/generator" search={{ poster: artwork.id }}>
                Advanced editor <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </section>

          <aside className="studio-panel studio-preview self-start">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display font-semibold">
                <Eye className="h-5 w-5 text-primary" />
                Live preview
              </h2>
              <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                LIVE
              </span>
            </div>
            <QrPreview
              options={options}
              data={studio.encoded}
              design={studio.design}
              poster={poster}
              caption={null}
              filename={`qrcraft-${artwork.id}`}
              onSave={(thumbnail) =>
                studio.saveCode({
                  name: artwork.name,
                  templateId: studio.templateId,
                  themeId: studio.themeId,
                  content: studio.encoded ?? "",
                  values: studio.values,
                  design: studio.design,
                  poster,
                  thumbnail,
                })
              }
            />
          </aside>
        </div>
        <div className="studio-benefits">
          {[
            { icon: Zap, label: "Instant preview" },
            { icon: Diamond, label: "High quality download" },
            { icon: Smartphone, label: "Mobile friendly" },
            { icon: ShieldCheck, label: "Created on your device" },
          ].map(({ icon: Icon, label }) => (
            <span key={label} className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-primary" />
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
