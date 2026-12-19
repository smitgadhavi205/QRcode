import type { QrDesign, QrPosterDesign } from "./qr-config";
import { renderQrBlob } from "./qr-export";
import { designForPosterQr } from "./qr-posters";

export interface SavedCode {
  id: string;
  name: string;
  templateId: string;
  themeId: string;
  /** PNG data URL preview of the rendered code. */
  thumbnail: string;
  /** The encoded payload string (what a scan opens). */
  content: string;
  values: Record<string, string>;
  design: QrDesign;
  poster?: QrPosterDesign;
  createdAt: number;
  favorite: boolean;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Rebuilds the full-size QR from the saved design and downloads it. */
export async function downloadSavedCode(code: SavedCode, extension: "png" | "jpeg" = "png") {
  const design = code.poster?.artworkId ? designForPosterQr(code.design) : code.design;
  const blob = await renderQrBlob(code.content, design, 1024, extension, false);
  downloadBlob(blob, `qrcraft-${slugify(code.name) || "code"}.${extension}`);
}

/** Converts a rendered QR blob into a data-URL thumbnail for the saved list. */
export async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("could not read blob"));
    reader.readAsDataURL(blob);
  });
}
