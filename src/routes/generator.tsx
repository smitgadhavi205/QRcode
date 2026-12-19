import { useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { GeneratorStudio } from "@/components/qr/generator-studio";
import { getTemplate, getTheme } from "@/lib/qr-config";
import { getPosterArtwork } from "@/lib/qr-posters";

interface GeneratorSearch {
  template?: string;
  theme?: string;
  poster?: string;
}

export const Route = createFileRoute("/generator")({
  validateSearch: (search: Record<string, unknown>): GeneratorSearch => {
    const template = typeof search["template"] === "string" ? search["template"] : undefined;
    const theme = typeof search["theme"] === "string" ? search["theme"] : undefined;
    const poster =
      typeof search["poster"] === "string" && getPosterArtwork(search["poster"])
        ? search["poster"]
        : undefined;
    return {
      ...(template ? { template } : {}),
      ...(theme ? { theme } : {}),
      ...(poster ? { poster } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "QR Code Generator — ThemenStudio" },
      {
        name: "description",
        content:
          "Create a custom QR code from any link, contact, Wi-Fi network or payment. 40+ themes, logo, background image, PNG/SVG/JPEG/WebP/PDF export.",
      },
      { property: "og:title", content: "QR Code Generator — ThemenStudio" },
      {
        property: "og:description",
        content:
          "40+ themes, logo support, scannability check, PNG/SVG/PDF export — free in your browser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GeneratorPage,
});

function GeneratorPage() {
  const search = Route.useSearch();
  // Keep the first valid value from the URL; later changes are user-driven.
  const initial = useRef<{ template: string | undefined; theme: string | undefined }>({
    template: undefined,
    theme: undefined,
  });
  if (!initial.current.template && !initial.current.theme) {
    initial.current = {
      template:
        search.template && getTemplate(search.template).id === search.template
          ? search.template
          : undefined,
      theme: search.theme && getTheme(search.theme).id === search.theme ? search.theme : undefined,
    };
  }

  useEffect(() => {
    document.title = "QR Code Generator — ThemenStudio";
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16">
      <section className="pt-10 pb-8">
        <p className="mb-3 font-display text-xs font-semibold tracking-[0.3em] text-primary">
          QR CODE STUDIO
        </p>
        <h1 className="max-w-2xl font-display text-3xl font-bold tracking-tight md:text-4xl">
          Build your QR code
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Pick what it should do, style it your way, and download it in any format — all without
          leaving this page.
        </p>
      </section>
      <GeneratorStudio
        key={search.poster ?? "editable"}
        {...(search.poster ? { initialPoster: search.poster } : {})}
        {...(initial.current.template ? { initialTemplate: initial.current.template } : {})}
        {...(initial.current.theme ? { initialTheme: initial.current.theme } : {})}
      />
    </main>
  );
}
