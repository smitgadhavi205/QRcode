import { matchesSearch } from "@/lib/search";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  THEME_CATEGORIES,
  THEMES,
  themeSwatch,
  type QrStyleTheme,
  type ThemeCategory,
} from "@/lib/qr-config";
import { cn } from "@/lib/utils";

/** Compact swatch grid with category filters and search — used inside the generator. */
export function ThemeSwatchGrid({
  activeId,
  onPick,
}: {
  activeId: string;
  onPick: (theme: QrStyleTheme) => void;
}) {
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
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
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
        <div className="relative ml-auto w-40">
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
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
        {themes.map((t) => {
          const active = t.id === activeId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onPick(t)}
              title={t.name}
              className={cn(
                "group flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-2.5 transition hover:border-primary/60",
                active && "border-primary ring-1 ring-primary",
              )}
            >
              <span
                className="flex h-12 w-full items-center justify-center rounded-lg border border-border/50"
                style={{ background: t.background }}
              >
                <span className="h-5 w-5 rounded-md" style={{ background: themeSwatch(t) }} />
              </span>
              <span className="w-full truncate text-center text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                {t.name}
              </span>
            </button>
          );
        })}
        {themes.length === 0 ? (
          <p className="col-span-full py-6 text-center text-sm text-muted-foreground">
            No themes match “{query}”.
          </p>
        ) : null}
      </div>
    </div>
  );
}
