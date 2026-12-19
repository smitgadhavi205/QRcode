import jsQR from "jsqr";

export type QrValidationStatus = "idle" | "checking" | "ready" | "needs-improvement";

export interface QrValidation {
  status: QrValidationStatus;
  /** True only after a successful decode — the only state that unlocks "Ready to Download". */
  scannable: boolean;
  message: string;
}

/** Renders a QR blob onto a scratch canvas and tries to decode it with jsQR. */
export async function validateQrBlob(blob: Blob): Promise<{ ok: boolean; decoded: string | null }> {
  const bitmap = await createImageBitmap(blob);
  try {
    const size = Math.min(512, bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return { ok: false, decoded: null };
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(bitmap, 0, 0, size, size);
    const image = ctx.getImageData(0, 0, size, size);
    const result = jsQR(image.data, image.width, image.height, {
      inversionAttempts: "attemptBoth",
    });
    return { ok: Boolean(result?.data), decoded: result?.data ?? null };
  } finally {
    bitmap.close();
  }
}
