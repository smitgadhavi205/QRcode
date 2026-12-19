import { matchesSearch } from "@/lib/search";
import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TemplateTile } from "@/components/qr/template-tile";
import { TEMPLATES, TEMPLATE_CATEGORIES, type TemplateCategory } from "@/lib/qr-config";
import { PosterPicker } from "@/components/qr/poster-picker";

export const Route = createFileRoute("/templates")({
  head: () => ({
    meta: [
      { title: "QR Code Templates — ThemenStudio" },
      {
        name: "description",
        content:
          "Ready-made QR code templates for ratings, followers, menus, tips, payments, business cards and more — each with a matching style.",
      },
      { property: "og:title", content: "QR Code Templates — ThemenStudio" },
      {
        property: "og:description",
        content:
          "Templates for ratings, followers, menus, tips, payments and more — one tap loads them in the studio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TemplatesPage,
});

function TemplatesPage() {
  const navigate = useNavigate({ from: "/templates" });
  const [category, setCategory] = useState<TemplateCategory | "all">("all");
  const [query, setQuery] = useState("");

  const templates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter(
      (t) =>
        (category === "all" || t.category === category) &&
        matchesSearch(`${t.name} ${t.tagline}`, q),
    );
  }, [category, query]);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16">
      <section className="pt-10 pb-8">
        <p className="mb-3 font-display text-xs font-semibold tracking-[0.3em] text-primary">
          TEMPLATE GALLERY
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Start from a template
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Each template pairs smart pre-filled content with a matching style. Tap one to open it in
          the studio — then swap in your own links and details.
        </p>
      </section>

      <section className="mb-10 flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold">Scan Me & business poster designs</h2>
        <PosterPicker
          onSelect={(id) => navigate({ to: "/generator", search: id ? { poster: id } : {} })}
        />
      </section>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
            category === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          All ({TEMPLATES.length})
        </button>
        {TEMPLATE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              category === c.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {c.label}
          </button>
        ))}
        <div className="relative ml-auto w-48">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates…"
            className="h-8 bg-card pl-8 text-xs"
            aria-label="Search templates"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {templates.map((t) => (
          <TemplateTile
            key={t.id}
            template={t}
            onUse={(id) => navigate({ to: "/generator", search: { template: id } })}
          />
        ))}
      </div>
      {templates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground">No templates match “{query}”.</p>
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
