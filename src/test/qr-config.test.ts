import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  buildQrOptions,
  defaultDesign,
  designForTheme,
  getTemplate,
  getTheme,
  posterForTheme,
  normalizeUrl,
  TEMPLATES,
  THEMES,
} from "@/lib/qr-config";
import { buildContentPayload, CONTENT_TYPES, getContentType } from "@/lib/qr-content";
import { getPosterThumbSrc, NEON_POSTER_ARTWORKS, POSTER_ARTWORKS } from "@/lib/qr-posters";

describe("QR themes", () => {
  it("offers themed presets across all categories", () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
    const categories = new Set(THEMES.map((t) => t.category));
    for (const c of ["gaming", "social", "anime", "lifestyle", "classic"] as const) {
      expect(categories.has(c)).toBe(true);
    }
  });

  it("includes the spec's flagship themes", () => {
    const ids = new Set(THEMES.map((t) => t.id));
    for (const id of ["bgmi", "instagram", "youtube", "gaming-neon", "gold-noir", "classic"]) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it("provides complete editable poster defaults for every theme", () => {
    for (const theme of THEMES) {
      const poster = posterForTheme(theme);
      expect(poster.title.length, `${theme.id} title`).toBeGreaterThan(0);
      expect(poster.subtitle.length, `${theme.id} subtitle`).toBeGreaterThan(0);
      expect(poster.cta.length, `${theme.id} call to action`).toBeGreaterThan(0);
      expect(poster.backgroundColor, `${theme.id} background`).toBe(theme.background);
      expect(poster.accentColor, `${theme.id} accent`).toBe(theme.accent);
      expect(poster.backgroundImage).toEqual({ url: null, name: null, opacity: 32 });
    }
  });
});

describe("QR templates", () => {
  it("covers the usage templates the user asked for", () => {
    const ids = TEMPLATES.map((t) => t.id);
    for (const id of [
      "custom",
      "rate-us",
      "follow-us",
      "menu",
      "tip-jar",
      "feedback",
      "shop",
      "newsletter",
      "bgmi",
      "youtube-template",
      "instagram-template",
      "portfolio",
      "business-card",
      "payment",
      "music",
      "event",
      "social-media",
    ]) {
      expect(ids).toContain(id);
    }
  });

  it("gives every template a valid theme, content type and caption", () => {
    const themeIds = new Set(THEMES.map((t) => t.id));
    const contentTypeIds = new Set(CONTENT_TYPES.map((t) => t.id));
    for (const t of TEMPLATES) {
      expect(themeIds.has(t.themeId)).toBe(true);
      expect(contentTypeIds.has(t.contentType)).toBe(true);
      expect(t.tagline.length).toBeGreaterThan(0);
    }
  });
});

describe("content payloads", () => {
  it.each([
    ["youtube", "youtube.com/watch?v=abc", "https://youtube.com/watch?v=abc"],
    ["youtube", "youtu.be/abc", "https://youtu.be/abc"],
    ["linkedin", "linkedin.com/in/yourname", "https://linkedin.com/in/yourname"],
    ["instagram", "instagram.com/yourname", "https://instagram.com/yourname"],
    ["facebook", "facebook.com/yourpage", "https://facebook.com/yourpage"],
  ] as const)("normalizes pasted %s links", (type, handle, expected) => {
    expect(buildContentPayload(type, { handle })).toEqual({ data: expected });
  });

  it.each(["phone", "sms"] as const)("preserves the international prefix for %s", (type) => {
    const result = buildContentPayload(type, { phone: "+44 20 7946 0958" });
    expect(result).toEqual({
      data: type === "phone" ? "tel:+442079460958" : "SMSTO:+442079460958:",
    });
  });

  it("preserves spaces in Wi-Fi credentials", () => {
    expect(
      buildContentPayload("wifi", { ssid: " Guest ", password: " secret ", security: "WPA" }),
    ).toEqual({ data: "WIFI:T:WPA;S: Guest ;P: secret ;;" });
  });

  it("escapes contact fields and keeps international phone numbers", () => {
    const result = buildContentPayload("vcard", {
      fullName: "Doe; Jane",
      organization: "One, Two\nThree",
      phone: "+44 2079460958",
    });
    expect(result).toEqual({
      data: "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Doe\\; Jane\r\nTEL:+442079460958\r\nORG:One\\, Two\\nThree\r\nEND:VCARD",
    });
  });

  it.each(["Infinity", "1e3", "0", "1.234"])("rejects invalid payment amount %s", (amount) => {
    expect(
      buildContentPayload("upi", { upiId: "name@bank", payeeName: "Name", amount }),
    ).toHaveProperty("error");
  });

  it("builds WhatsApp links with country code and message", () => {
    const result = buildContentPayload("whatsapp", {
      countryCode: "+91",
      phone: "98765 43210",
      message: "Hi!",
    });
    expect(result).toEqual({ data: "https://wa.me/919876543210?text=Hi!" });
  });

  it("builds a Wi-Fi payload with escaped characters", () => {
    const result = buildContentPayload("wifi", {
      ssid: "Cafe;Guest",
      security: "WPA",
      password: "pass;word",
      hidden: "false",
    });
    expect(result).toEqual({ data: "WIFI:T:WPA;S:Cafe\\;Guest;P:pass\\;word;;" });
  });

  it("rejects a UPI amount that is not positive", () => {
    const result = buildContentPayload("upi", {
      upiId: "name@okhdfcbank",
      payeeName: "Name",
      amount: "-5",
    });
    expect("error" in result).toBe(true);
  });

  it("builds UPI payments with an optional amount", () => {
    const result = buildContentPayload("upi", {
      upiId: "name@okhdfcbank",
      payeeName: "Aarav",
      amount: "199",
    });
    expect(result).toEqual({
      data: "upi://pay?pa=name%40okhdfcbank&pn=Aarav&cu=INR&am=199",
    });
  });

  it("strips @ from Instagram handles", () => {
    const result = buildContentPayload("instagram", { handle: "@your.handle" });
    expect(result).toEqual({ data: "https://instagram.com/your.handle" });
  });

  it("requires every type's mandatory fields", () => {
    for (const def of CONTENT_TYPES) {
      const empty = Object.fromEntries(Object.entries(def.defaults).map(([k]) => [k, ""]));
      const result = def.build(empty);
      expect("error" in result, `${def.id} should require input`).toBe(true);
    }
  });
});

describe("normalizeUrl", () => {
  it("adds https:// to bare links", () => {
    expect(normalizeUrl("example.com/menu")).toBe("https://example.com/menu");
  });

  it("keeps existing protocols", () => {
    expect(normalizeUrl("https://example.com")).toBe("https://example.com");
    expect(normalizeUrl("mailto:hi@example.com")).toBe("mailto:hi@example.com");
  });

  it("returns empty for blank input", () => {
    expect(normalizeUrl("   ")).toBe("");
  });
});

describe("buildQrOptions", () => {
  it("encodes the data at export size", () => {
    const opts = buildQrOptions({
      data: "https://example.com",
      design: defaultDesign(),
      size: 1024,
    });
    expect(opts.data).toBe("https://example.com");
    expect(opts.width).toBe(1024);
    expect(opts.height).toBe(1024);
    expect(opts.qrOptions?.errorCorrectionLevel).toBe("M");
  });

  it("raises error correction when a logo is present", () => {
    const design = {
      ...defaultDesign(),
      logo: { ...defaultDesign().logo, url: "data:image/png;base64,x" },
    };
    const opts = buildQrOptions({ data: "https://example.com", design });
    expect(opts.qrOptions?.errorCorrectionLevel).toBe("H");
    expect(opts.image).toBe("data:image/png;base64,x");
  });

  it("maps theme gradients into library color stops", () => {
    const design = designForTheme(getTheme("ember"));
    const opts = buildQrOptions({ data: "https://example.com", design });
    expect(opts.dotsOptions?.gradient?.colorStops?.[0]?.color).toBe("#e85d3a");
    expect(opts.backgroundOptions?.color).toBe("#171717");
  });

  it("honours a forced transparent background", () => {
    const opts = buildQrOptions({
      data: "https://example.com",
      design: defaultDesign(),
      forceTransparent: true,
    });
    expect(opts.backgroundOptions?.color).toBe("transparent");
  });

  it("applies a template's theme and content type", () => {
    const template = getTemplate("payment");
    expect(template.contentType).toBe("upi");
    expect(getTheme(template.themeId).id).toBe(template.themeId);
  });

  it("backs every poster artwork and thumbnail with an existing WebP asset", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    for (const artwork of [...POSTER_ARTWORKS, ...NEON_POSTER_ARTWORKS]) {
      expect(artwork.src.endsWith(".webp")).toBe(true);
      expect(fs.existsSync(path.join(publicDir, artwork.src))).toBe(true);
      const thumb = getPosterThumbSrc(artwork);
      expect(fs.existsSync(path.join(publicDir, thumb))).toBe(true);
    }
  });
});
