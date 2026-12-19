import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Check,
  Download,
  Infinity as InfinityIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — ThemenStudio" },
      {
        name: "description",
        content:
          "ThemenStudio is free — every theme, template and export format, with no sign-up, no watermarks and no limits.",
      },
      { property: "og:title", content: "Pricing — ThemenStudio" },
      {
        property: "og:description",
        content:
          "Every theme, template and export format. Free, with no sign-up and no watermarks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PricingPage,
});

const INCLUDED = [
  "All 40+ themes and every template",
  "14 content types — links, Wi-Fi, vCards, UPI and more",
  "Logo and background image support",
  "PNG, SVG, JPEG, WebP and PDF exports",
  "Resolutions up to 4096 px, transparent background",
  "Built-in scannability check",
  "Unlimited codes, no watermarks",
];

const NEVER = [
  "No account needed",
  "No credit card",
  "No watermarks",
  "No tracking — nothing leaves your device",
];

function PricingPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16">
      <section className="pt-10 pb-8 text-center">
        <p className="mb-3 font-display text-xs font-semibold tracking-[0.3em] text-primary">
          PRICING
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Everything, free forever
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          ThemenStudio runs entirely in your browser, so there's nothing to charge for. No tiers, no
          trials — the full studio is the product.
        </p>
      </section>

      <div className="mx-auto max-w-lg">
        <div className="rounded-3xl border border-primary/40 bg-card p-8 shadow-[0_20px_80px_-40px_var(--color-primary)]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Free</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <BadgeCheck className="h-3.5 w-3.5" /> Current plan
            </span>
          </div>
          <p className="mt-4 font-display text-5xl font-bold">
            $0
            <span className="ml-2 align-middle text-base font-medium text-muted-foreground">
              / forever
            </span>
          </p>
          <ul className="mt-6 flex flex-col gap-2.5">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-2 border-t border-border pt-5">
            {NEVER.map((item) => (
              <p key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" /> {item}
              </p>
            ))}
          </div>
          <Button size="lg" className="mt-7 w-full" asChild>
            <Link to="/generator">
              Open the studio <Sparkles className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
        {[
          {
            icon: InfinityIcon,
            title: "No limits",
            text: "Generate and download as many codes as you like.",
          },
          {
            icon: Download,
            title: "Full ownership",
            text: "Your exports are yours — use them commercially, no attribution.",
          },
          {
            icon: ShieldCheck,
            title: "Private by design",
            text: "Nothing you type is sent anywhere; there's no server to store it.",
          },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-border bg-card p-5 text-center">
            <f.icon className="mx-auto h-6 w-6 text-primary" />
            <h3 className="mt-3 font-display text-sm font-semibold">{f.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
