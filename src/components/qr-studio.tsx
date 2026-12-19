import { useEffect, useRef, useState } from "react";
import type QRCodeStyling from "qr-code-styling";
import type { Options } from "qr-code-styling";
import { Download, FileImage, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

interface QrStudioProps {
  options: Options;
  caption: string | null;
  accent: string;
  backgroundColor: string;
  filename: string;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Renders the live QR preview and owns the download buttons. */
export function QrStudio({ options, caption, accent, backgroundColor, filename }: QrStudioProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);
  const optionsRef = useRef<Options>(options);
  optionsRef.current = options;
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void import("qr-code-styling").then(({ default: QRCodeStylingImpl }) => {
      if (!alive || !containerRef.current) return;
      const qr = new QRCodeStylingImpl(optionsRef.current);
      qr.append(containerRef.current);
      qrRef.current = qr;
    });
    return () => {
      alive = false;
      qrRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
  }, []);

  useEffect(() => {
    qrRef.current?.update(options);
  }, [options]);

  async function handleDownload(extension: "png" | "svg" | "jpeg") {
    const qr = qrRef.current;
    if (!qr) return;
    setBusy(extension);
    try {
      await qr.download({ name: filename, extension });
      toast.success(`Saved ${filename}.${extension}`);
    } catch {
      toast.error("Download failed — please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function handleCaptionDownload() {
    const qr = qrRef.current;
    if (!qr || !caption) return;
    setBusy("caption");
    try {
      const raw = await qr.getRawData("png");
      if (!raw) throw new Error("empty qr data");
      const blob =
        raw instanceof Blob
          ? raw
          : new Blob([raw as unknown as BlobPart], {
              type: "image/png",
            });
      const bitmap = await createImageBitmap(blob);

      const width = options.width ?? 1024;
      const bandHeight = 170;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = width + bandHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no 2d context");

      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      try {
        await document.fonts.load("700 54px 'Space Grotesk'");
      } catch {
        /* font loading is best-effort */
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = accent;
      ctx.font = "700 54px 'Space Grotesk', 'DM Sans', sans-serif";
      const letterSpacing = 10;
      const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
      ctxWithSpacing.letterSpacing = `${letterSpacing}px`;
      ctx.fillText(caption, width / 2 + letterSpacing / 2, bandHeight / 2);
      ctx.drawImage(bitmap, 0, bandHeight);
      bitmap.close();

      const out = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"),
      );
      triggerDownload(out, `${filename}-caption.png`);
      toast.success(`Saved ${filename}-caption.png`);
    } catch {
      toast.error("Could not build the captioned image — please try again.");
    } finally {
      setBusy(null);
    }
  }

  const disabled = busy !== null;

  return (
    <div className="flex flex-col gap-4">
      {caption ? (
        <p
          className="text-center font-display text-sm font-semibold tracking-[0.35em]"
          style={{ color: accent }}
        >
          {caption}
        </p>
      ) : null}
      <div className="overflow-hidden rounded-2xl border border-border bg-card p-3">
        <div
          ref={containerRef}
          className="overflow-hidden rounded-lg [&_canvas]:h-auto [&_canvas]:w-full"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => void handleDownload("png")} disabled={disabled}>
          {busy === "png" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          PNG
        </Button>
        <Button variant="outline" onClick={() => void handleDownload("svg")} disabled={disabled}>
          {busy === "svg" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileImage className="h-4 w-4" />
          )}
          SVG
        </Button>
        <Button
          variant="secondary"
          className="col-span-2"
          onClick={() => void handleCaptionDownload()}
          disabled={disabled || !caption}
        >
          {busy === "caption" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          PNG with caption text
        </Button>
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Exports are 1024×1024 px — crisp for print and screens.
      </p>
    </div>
  );
}
