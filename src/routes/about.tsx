import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Sparkles, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About ThemenStudio" },
      {
        name: "description",
        content:
          "Why ThemenStudio exists: a fast, private, in-browser QR code studio with real themes and templates — and how it works under the hood.",
      },
      { property: "og:title", content: "About ThemenStudio" },
      {
        property: "og:description",
        content: "A fast, private, in-browser QR code studio with real themes and templates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-16">
      <section className="pt-10 pb-8">
        <p className="mb-3 font-display text-xs font-semibold tracking-[0.3em] text-primary">
          ABOUT
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          QR codes that get scanned
        </h1>
      </section>

      <div className="flex flex-col gap-8 text-muted-foreground">
        <p className="text-base">
          Most QR codes are black boxes on white squares — technically fine, visually forgettable.
          ThemenStudio started from a simple observation: a code that matches your brand gets scanned
          more. People trust what looks intentional.
        </p>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <Zap className="h-5 w-5 text-primary" /> What it does
          </h2>
          <p className="mt-3">
            ThemenStudio turns links, contacts, Wi-Fi networks, payments and more into styled, scannable
            QR codes. Fourteen content types cover the everyday cases — from a restaurant menu to a
            UPI tip jar — and 40+ hand-tuned themes make each code feel designed rather than
            generated. Templates pair smart pre-filled content with a matching style, so a "Scan to
            rate us" card takes one tap.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <ShieldCheck className="h-5 w-5 text-primary" /> Private by design
          </h2>
          <p className="mt-3">
            There is no server doing the work. Your link, your contact card, your Wi-Fi password —
            all of it is encoded right here in your browser. Every code is even decoded again with a
            real scanner library before you download it, so you never print an unscannable image.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <Sparkles className="h-5 w-5 text-primary" /> Built to be honest
          </h2>
          <p className="mt-3">
            No accounts, no watermarks, no upsell. The exports are print-quality — vector SVG, PNG
            up to 4096 px, and PDF — and they're yours to use anywhere, commercially included.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pb-4">
          <Button asChild>
            <Link to="/generator">Try the generator</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/templates">Browse templates</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
