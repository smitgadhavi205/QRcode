import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — ThemenStudio" },
      {
        name: "description",
        content:
          "Answers about ThemenStudio: scannability, print quality, dynamic codes, privacy, and what the exports include.",
      },
      { property: "og:title", content: "FAQ — ThemenStudio" },
      {
        property: "og:description",
        content: "Answers about scannability, print quality, dynamic codes and privacy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FaqPage,
});

const FAQS: { q: string; a: string }[] = [
  {
    q: "Are the styled codes still scannable?",
    a: "Yes — every code is decoded with a real QR scanner library before you download it. If a color combination is too low-contrast, the preview shows a warning so you can fix it before printing.",
  },
  {
    q: "Can I use these codes in print?",
    a: "Absolutely. SVG is vector-based and scales to any size, PNG goes up to 4096 px, and PDF wraps the render in a print-ready page. Keep the quiet zone (the blank margin around the code) intact and printers handle the rest.",
  },
  {
    q: "Are the codes dynamic or static?",
    a: "Static. The destination is encoded directly in the code, so it works forever with no service to renew — but the target can't be changed after printing. If you need to swap destinations later, encode a short link you control and point that wherever you like.",
  },
  {
    q: "Does my data leave my device?",
    a: "No. Encoding, styling, validation and export all run in your browser. There is no account, no upload and no analytics on your content.",
  },
  {
    q: "What can I encode besides links?",
    a: "Plain text, email drafts, phone numbers, WhatsApp chats, Wi-Fi credentials, contact cards (vCard), SMS drafts, map locations, YouTube and Instagram profiles, Facebook pages, LinkedIn profiles and UPI payments.",
  },
  {
    q: "Why does my logo make the code denser?",
    a: "A center logo covers part of the code, so ThemenStudio automatically raises error correction to level H — that means more backup data and slightly denser modules. It stays fully scannable; the code just looks a bit tighter.",
  },
  {
    q: "Can I use my own logo or a background image?",
    a: "Yes — upload a logo to place it in the center with adjustable size and spacing, or a background image shown faintly behind the dots. Both are processed locally and never uploaded.",
  },
  {
    q: "Do the downloads have watermarks?",
    a: "None. What you download is exactly the code you designed.",
  },
];

function FaqPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-16">
      <section className="pt-10 pb-8">
        <p className="mb-3 font-display text-xs font-semibold tracking-[0.3em] text-primary">FAQ</p>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
          Frequently asked questions
        </h1>
      </section>

      <div className="flex flex-col gap-3">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="group rounded-2xl border border-border bg-card px-5 py-4 [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer items-center justify-between gap-4 font-display text-sm font-semibold">
              {item.q}
              <span className="text-muted-foreground transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Didn't find your answer? The studio explains itself as you go.
        </p>
        <Button className="mt-4" asChild>
          <Link to="/generator">Open the generator</Link>
        </Button>
      </div>
    </main>
  );
}
