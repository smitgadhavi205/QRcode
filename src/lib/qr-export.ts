import {
  buildQrOptions,
  getContrastingTextColor,
  type QrDesign,
  type QrPosterDesign,
} from "./qr-config";
import { designForPosterQr, getPosterArtwork } from "./qr-posters";

export type ExportFormat = "png" | "svg" | "jpeg" | "webp" | "pdf";

export interface ExportFormatDef {
  id: ExportFormat;
  label: string;
  /** True when the format supports an alpha channel. */
  alpha: boolean;
}

export const EXPORT_FORMATS: ExportFormatDef[] = [
  { id: "png", label: "PNG", alpha: true },
  { id: "svg", label: "SVG", alpha: true },
  { id: "jpeg", label: "JPEG", alpha: false },
  { id: "webp", label: "WebP", alpha: true },
  { id: "pdf", label: "PDF", alpha: false },
];

export const RESOLUTIONS = [
  { id: "standard", label: "Standard · 1024 px", size: 1024 },
  { id: "high", label: "High · 2048 px", size: 2048 },
  { id: "print", label: "Print · 4096 px", size: 4096 },
] as const;

export type ResolutionId = (typeof RESOLUTIONS)[number]["id"] | "custom";

/** Slugifies a user-supplied filename so every OS accepts the download. */
export function exportFilename(raw: string): string {
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "qrcraft-code";
}

function asBlob(raw: unknown, mime: string): Blob {
  if (raw instanceof Blob) return raw.type ? raw : new Blob([raw], { type: mime });
  if (typeof raw === "string") return new Blob([raw], { type: mime });
  return new Blob([raw as BlobPart], { type: mime });
}

export async function renderQrBlob(
  data: string,
  design: QrDesign,
  size: number,
  format: ExportFormat,
  transparent: boolean,
): Promise<Blob> {
  const { default: QRCodeStyling } = await import("qr-code-styling");
  const alpha = EXPORT_FORMATS.find((f) => f.id === format)?.alpha ?? false;
  const outputTransparent = alpha && (transparent || design.transparentBg) && !design.bgImage.url;
  const qr = new QRCodeStyling(
    buildQrOptions({
      data,
      design: { ...design, transparentBg: outputTransparent },
      size,
      forceTransparent: outputTransparent,
    }),
  );
  // Rasterize once as PNG; compose the same background shown in the preview.
  const raw = await qr.getRawData(format === "svg" ? "svg" : "png");
  if (!raw) throw new Error("empty qr data");
  let blob = asBlob(raw, format === "svg" ? "image/svg+xml" : "image/png");

  if (format === "svg") {
    if (!design.bgImage.url) return blob;
    const svg = new DOMParser().parseFromString(await blob.text(), "image/svg+xml");
    const root = svg.documentElement;
    const ns = "http://www.w3.org/2000/svg";
    const background = svg.createElementNS(ns, "rect");
    background.setAttribute("width", String(size));
    background.setAttribute("height", String(size));
    background.setAttribute("fill", design.bgColor);
    const image = svg.createElementNS(ns, "image");
    image.setAttribute("href", design.bgImage.url);
    image.setAttribute("width", String(size));
    image.setAttribute("height", String(size));
    image.setAttribute("preserveAspectRatio", "xMidYMid slice");
    image.setAttribute("opacity", String(design.bgImage.opacity / 100));
    root.insertBefore(image, root.firstChild);
    root.insertBefore(background, root.firstChild);
    return new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
  }

  if (design.bgImage.url || format === "jpeg" || format === "webp") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create export canvas");
    if (!outputTransparent) {
      context.fillStyle = design.bgColor;
      context.fillRect(0, 0, size, size);
    }
    if (design.bgImage.url) {
      const background = await loadImage(design.bgImage.url);
      const scale = Math.max(size / background.width, size / background.height);
      context.globalAlpha = design.bgImage.opacity / 100;
      context.drawImage(
        background,
        (size - background.width * scale) / 2,
        (size - background.height * scale) / 2,
        background.width * scale,
        background.height * scale,
      );
      context.globalAlpha = 1;
    }
    const url = URL.createObjectURL(blob);
    const image = await loadImage(url).finally(() => URL.revokeObjectURL(url));
    context.drawImage(image, 0, 0, size, size);
    const mime = format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
    blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error("Could not export image"))),
        mime,
      );
    });
  }

  if (format !== "pdf") return blob;
  // PDF: embed the rendered PNG on a page exactly the size of the image.
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const image = await doc.embedPng(await blob.arrayBuffer());
  const page = doc.addPage([image.width, image.height]);
  page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  const bytes = await doc.save();
  return new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
}

export interface ExportRequest {
  data: string;
  design: QrDesign;
  size: number;
  format: ExportFormat;
  transparent: boolean;
  filename: string;
}

/** Renders the QR at the requested resolution and triggers a browser download. */
export async function exportQr({
  data,
  design,
  size,
  format,
  transparent,
  filename,
}: ExportRequest) {
  const blob = await renderQrBlob(data, design, size, format, transparent);
  const ext = format === "jpeg" ? "jpg" : format;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${exportFilename(filename)}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return `${exportFilename(filename)}.${ext}`;
}

function wrapCanvasText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = [];
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    const lastLine = lines[lines.length - 1];
    if (!lastLine || context.measureText(`${lastLine} ${word}`).width > maxWidth) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = `${lastLine} ${word}`;
    }
  }
  if (lines.length > maxLines) {
    lines.length = maxLines;
    const last = lines[maxLines - 1];
    if (last !== undefined) lines[maxLines - 1] = `${last.replace(/[.…]+$/, "")}…`;
  }
  return lines;
}

function roundedRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.arcTo(x + width, y, x + width, y + radius, radius);
  context.lineTo(x + width, y + height - radius);
  context.arcTo(x + width, y + height, x + width - radius, y + height, radius);
  context.lineTo(x + radius, y + height);
  context.arcTo(x, y + height, x, y + height - radius, radius);
  context.lineTo(x, y + radius);
  context.arcTo(x, y, x + radius, y, radius);
  context.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load poster image"));
    image.crossOrigin = "anonymous";
    image.src = src;
  });
}

export interface PosterExportRequest {
  data: string;
  design: QrDesign;
  poster: QrPosterDesign;
  filename: string;
}

/** Composes a print-friendly poster PNG in the browser, including its styled QR and logo. */
export async function exportPoster({ data, design, poster, filename }: PosterExportRequest) {
  const blob = await renderPosterBlob({ data, design, poster, filename });
  const outputUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = outputUrl;
  anchor.download = `${exportFilename(filename)}-poster.png`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(outputUrl), 30_000);
  return `${exportFilename(filename)}-poster.png`;
}

export async function renderPosterBlob({
  data,
  design,
  poster,
}: PosterExportRequest): Promise<Blob> {
  const artwork = getPosterArtwork(poster.artworkId);
  if (artwork) {
    const canvas = document.createElement("canvas");
    canvas.width = artwork.width;
    canvas.height = artwork.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create poster canvas");
    const background = await loadImage(artwork.src);
    if (artwork.crop) {
      const crop = artwork.crop;
      context.drawImage(
        background,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        artwork.width,
        artwork.height,
      );
    } else {
      context.drawImage(background, 0, 0, artwork.width, artwork.height);
    }
    const blob = await renderQrBlob(
      data,
      designForPosterQr(design, artwork.qr.size),
      artwork.qr.size,
      "png",
      false,
    );
    const url = URL.createObjectURL(blob);
    const image = await loadImage(url).finally(() => URL.revokeObjectURL(url));
    context.fillStyle = design.bgColor;
    context.fillRect(artwork.qr.x, artwork.qr.y, artwork.qr.size, artwork.qr.size);
    context.drawImage(image, artwork.qr.x, artwork.qr.y, artwork.qr.size, artwork.qr.size);
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error("Could not export poster"))),
        "image/png",
      );
    });
  }
  const qrBlob = await renderQrBlob(data, design, 560, "png", false);
  const qrUrl = URL.createObjectURL(qrBlob);
  const qrImage = await loadImage(qrUrl).finally(() => URL.revokeObjectURL(qrUrl));
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1365;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create poster canvas");

  context.fillStyle = poster.backgroundColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (poster.backgroundImage.url) {
    const backgroundImage = await loadImage(poster.backgroundImage.url);
    const scale = Math.max(
      canvas.width / backgroundImage.width,
      canvas.height / backgroundImage.height,
    );
    const imageWidth = backgroundImage.width * scale;
    const imageHeight = backgroundImage.height * scale;
    context.globalAlpha = poster.backgroundImage.opacity / 100;
    context.drawImage(
      backgroundImage,
      (canvas.width - imageWidth) / 2,
      (canvas.height - imageHeight) / 2,
      imageWidth,
      imageHeight,
    );
    context.globalAlpha = 1;
  }

  const centerX = canvas.width / 2;
  const textWidth = 856;
  context.fillStyle = poster.accentColor;
  context.fillRect(centerX - 72, 82, 144, 9);

  const titleFontSize = poster.title.length > 42 ? 54 : poster.title.length > 24 ? 66 : 78;
  context.font = `700 ${titleFontSize}px 'Space Grotesk', sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "top";
  context.fillStyle = poster.textColor;
  const titleLineHeight = Math.round(titleFontSize * 1.15);
  const titleLines = wrapCanvasText(context, poster.title, textWidth, 3);
  const titleTop = 154;
  titleLines.forEach((line, index) =>
    context.fillText(line, centerX, titleTop + index * titleLineHeight),
  );

  const subtitleFontSize = 30;
  context.font = `500 ${subtitleFontSize}px 'DM Sans', sans-serif`;
  context.globalAlpha = 0.88;
  const subtitleLines = wrapCanvasText(context, poster.subtitle, textWidth, 3);
  const subtitleTop = titleTop + titleLines.length * titleLineHeight + 20;
  subtitleLines.forEach((line, index) => context.fillText(line, centerX, subtitleTop + index * 40));
  context.globalAlpha = 1;

  const qrSize = 520;
  const qrX = (canvas.width - qrSize) / 2;
  const qrY = Math.max(500, subtitleTop + subtitleLines.length * 40 + 34);
  context.strokeStyle = poster.accentColor;
  context.lineWidth = 14;
  context.strokeRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36);
  context.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

  const cta = poster.cta.trim();
  if (cta) {
    context.font = "700 30px 'Space Grotesk', sans-serif";
    const ctaWidth = Math.min(textWidth, Math.max(320, context.measureText(cta).width + 82));
    const ctaHeight = 82;
    const ctaY = qrY + qrSize + 58;
    roundedRectPath(context, centerX - ctaWidth / 2, ctaY, ctaWidth, ctaHeight, 18);
    context.fillStyle = poster.accentColor;
    context.fill();
    context.fillStyle = getContrastingTextColor(poster.accentColor);
    context.textBaseline = "middle";
    context.fillText(cta, centerX, ctaY + ctaHeight / 2, ctaWidth - 36);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Could not export poster image"));
    }, "image/png");
  });
  return blob;
}

/** Copies the rendered QR to the clipboard as a PNG image. */
export async function copyQrImage(
  data: string,
  design: QrDesign,
  transparent: boolean,
): Promise<boolean> {
  try {
    const blob = await renderQrBlob(data, design, 1024, "png", transparent);
    const item = new ClipboardItem({ "image/png": blob });
    await navigator.clipboard.write([item]);
    return true;
  } catch {
    return false;
  }
}

/** Copies a plain string (the encoded payload) to the clipboard. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
