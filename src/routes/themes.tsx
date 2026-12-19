import { matchesSearch } from "@/lib/search";
import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MiniQr } from "@/components/qr/mini-qr";
import {
  THEME_CATEGORIES,
  THEMES,
  getContrastingTextColor,
  posterForTheme,
  type ThemeCategory,
} from "@/lib/qr-config";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/themes")({
  head: () => ({
    meta: [
      { title: "QR Code Themes & Styles — ThemenStudio" },
      {
        name: "description",
        content:
          "40+ hand-tuned QR code styles across gaming, social, anime, lifestyle and classic looks. Preview every theme and apply it in one tap.",
      },
      { property: "og:title", content: "QR Code Themes & Styles — ThemenStudio" },
      {
        property: "og:description",
        content:
          "Gaming, social, anime, lifestyle and classic QR styles — preview and apply in one tap.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ThemesPage,
});

function ThemesPage() {
  const navigate = useNavigate({ from: "/themes" });
  const [category, setCategory] = useState<ThemeCategory | "all">("all");
  const [query, setQuery] = useState("");

  const themes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THEMES.filter(
      (t) =>
        (category === "all" || t.category === category) &&
        matchesSearch(`${t.name} ${t.category}`, q),
    );
  }, [category, query]);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16">
      <section className="pt-10 pb-8">
        <p className="mb-3 font-display text-xs font-semibold tracking-[0.3em] text-primary">
          THEME GALLERY
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Pick a style</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Every theme is a real, scannable preview. Tap one to apply it in the studio — colors,
          patterns and eye shapes all follow.
        </p>
      </section>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium transition",
            category === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:text-foreground",
          )}
        >
          All ({THEMES.length})
        </button>
        {THEME_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition",
              category === c.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {c.label}
          </button>
        ))}
        <div className="relative ml-auto w-48">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search themes…"
            className="h-8 bg-card pl-8 text-xs"
            aria-label="Search themes"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {themes.map((t) => {
          const poster = posterForTheme(t);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => navigate({ to: "/generator", search: { theme: t.id } })}
              className="group overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-primary/70"
              aria-label={`Edit ${t.name} poster`}
            >
              <div
                className="relative flex aspect-[3/4] flex-col justify-between overflow-hidden p-3 sm:p-4"
                style={{ backgroundColor: poster.backgroundColor, color: poster.textColor }}
              >
                <span
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ backgroundColor: poster.accentColor }}
                />
                <div className="relative flex flex-col gap-1 pt-1">
                  <span className="font-display text-[9px] font-semibold uppercase text-muted-foreground">
                    {t.name}
                  </span>
                  <span className="line-clamp-2 font-display text-sm font-bold leading-tight sm:text-base">
                    {poster.title}
                  </span>
                  <span className="line-clamp-2 text-[10px] leading-snug opacity-80 sm:text-xs">
                    {poster.subtitle}
                  </span>
                </div>
                <div
                  className="relative mx-auto flex aspect-square w-[68%] items-center justify-center overflow-hidden rounded-md border-2 p-1"
                  style={{ backgroundColor: t.background, borderColor: poster.accentColor }}
                >
                  <MiniQr theme={t} size={120} />
                </div>
                <span
                  className="relative mx-auto max-w-full truncate rounded-full px-3 py-1 text-center text-[9px] font-bold sm:text-[10px]"
                  style={{
                    backgroundColor: poster.accentColor,
                    color: getContrastingTextColor(poster.accentColor),
                  }}
                >
                  {poster.cta}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <span className="truncate font-display text-sm font-semibold">{t.name}</span>
                <span
                  className="h-5 w-5 shrink-0 rounded-full border border-border/50"
                  style={{
                    background:
                      typeof t.dots === "string"
                        ? t.dots
                        : `linear-gradient(135deg, ${t.dots.stops[0]}, ${t.dots.stops[1]})`,
                  }}
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
      {themes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground">No themes match “{query}”.</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : null}
    </main>
  );
}
