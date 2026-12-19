import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type QRCodeStyling from "qr-code-styling";
import type { Options } from "qr-code-styling";
import {
  CheckCircle2,
  ClipboardCopy,
  Copy,
  Download,
  Loader2,
  Save,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  copyQrImage,
  copyText,
  exportPoster,
  exportQr,
  renderQrBlob,
  EXPORT_FORMATS,
  RESOLUTIONS,
} from "@/lib/qr-export";
import { validateQrBlob, type QrValidationStatus } from "@/lib/qr-validate";
import { blobToDataUrl } from "@/lib/qr-saved";
import {
  getContrastingTextColor,
  type FrameId,
  type QrDesign,
  type QrPosterDesign,
} from "@/lib/qr-config";
import { cn } from "@/lib/utils";
import { ArtworkPoster } from "@/components/qr/artwork-poster";
import { designForPosterQr, getPosterArtwork, preloadPosterImage } from "@/lib/qr-posters";

interface QrPreviewProps {
  mode?: "default" | "mobile-editor" | "mobile-download";
  downloadSlot?: HTMLElement | null;
  showEditablePoster?: boolean;
  options: Options | null;
  /** The encoded payload — what exports render and "Copy content" copies. */
  data: string | null;
  design: QrDesign;
  poster: QrPosterDesign;
  caption: string | null;
  filename: string;
  /** Called with a PNG data-URL thumbnail whenever the code is saved. */
  onSave?: (thumbnail: string) => void;
}

const selectClass = "h-9 rounded-md border border-input bg-card px-2.5 text-sm";

function frameClass(frame: FrameId): string {
  switch (frame) {
    case "classic":
      return "border border-border rounded-lg";
    case "rounded":
      return "border border-border rounded-3xl";
    case "minimal":
      return "border border-transparent p-3";
    case "business":
      return "border-b-4 border-primary rounded-lg";
    default:
      return "";
  }
}

/** Renders the live QR preview with validation, exports, copy and save. */
export function QrPreview({
  mode = "default",
  downloadSlot,
  showEditablePoster = false,
  options,
  data,
  design,
  poster,
  caption,
  filename,
  onSave,
}: QrPreviewProps) {
  const artwork = getPosterArtwork(poster.artworkId);
  const showQrStage = mode !== "default" && !showEditablePoster;
  const exportDesign = artwork ? designForPosterQr(design) : design;
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);
  const [renderedOptions, setRenderedOptions] = useState<Options | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<QrValidationStatus>("idle");
  const [format, setFormat] = useState<(typeof EXPORT_FORMATS)[number]["id"]>("png");
  const [resolution, setResolution] = useState<(typeof RESOLUTIONS)[number]["id"] | "custom">(
    "standard",
  );
  const [customSize, setCustomSize] = useState(1024);
  const [name, setName] = useState(filename);
  const [transparent, setTransparent] = useState(false);

  useEffect(() => setName(filename), [filename]);
  useEffect(() => {
    preloadPosterImage(artwork?.src);
  }, [artwork?.src]);

  const captureThumbnail = useCallback(async (): Promise<string | null> => {
    const qr = qrRef.current;
    if (!qr) return null;
    try {
      if (!data) return null;
      const blob = await renderQrBlob(
        data,
        artwork ? designForPosterQr(design, 256) : design,
        256,
        "png",
        false,
      );
      return await blobToDataUrl(blob);
    } catch {
      return null;
    }
  }, [data, design, artwork]);

  useEffect(() => {
    let alive = true;
    const container = containerRef.current;
    qrRef.current = null;
    setRenderedOptions(null);
    setRenderError(null);
    setStatus(options && data ? "checking" : "idle");
    if (!options || !data) {
      container?.replaceChildren();
      return () => {
        alive = false;
      };
    }
    // Rebuild rather than deep-merge: removed logos and gradients must disappear.
    if (container) {
      void (async () => {
        try {
          const { default: QRCodeStylingImpl } = await import("qr-code-styling");
          if (!alive) return;
          const qr = new QRCodeStylingImpl(options);
          container.replaceChildren();
          qr.append(container);
          qrRef.current = qr;
          setRenderedOptions(options);
          const raw = await qr.getRawData("png");
          if (!raw) throw new Error("empty");
          if (!alive) return;
          const blob =
            raw instanceof Blob
              ? raw
              : new Blob([raw as unknown as BlobPart], { type: "image/png" });
          try {
            const validationBlob =
              !artwork && design.bgImage.url
                ? await renderQrBlob(data, design, 1024, "png", false)
                : blob;
            const { ok, decoded } = await validateQrBlob(validationBlob);
            if (alive) setStatus(ok && decoded === data ? "ready" : "needs-improvement");
          } catch {
            if (alive) setStatus("needs-improvement");
          }
        } catch {
          if (alive) {
            container.replaceChildren();
            qrRef.current = null;
            setRenderedOptions(null);
            setStatus("idle");
            setRenderError(
              "Could not generate this QR code. Shorten the content or try another image.",
            );
          }
        }
      })();
    }
    return () => {
      alive = false;
      qrRef.current = null;
    };
  }, [options, data, design, artwork, showQrStage]);

  const previewClass = cn(
    "flex flex-col gap-4",
    mode !== "default" && "neon-preview",
    mode === "mobile-editor" && "neon-preview-editor",
  );
  const showScanMePill = design.frame === "scanme";
  const businessLabel = design.frame === "business" ? (caption ?? "SCAN ME") : null;
  const preview = artwork ? (
    <ArtworkPoster artwork={artwork}>
      <div
        ref={containerRef}
        className="w-full"
        aria-label={options && data ? "Generated QR code" : undefined}
      />
    </ArtworkPoster>
  ) : showQrStage ? (
    <div
      className={cn("neon-qr-stage", frameClass(design.frame))}
      style={{ background: design.bgColor }}
    >
      {design.bgImage.url && (
        <img
          src={design.bgImage.url}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ opacity: design.bgImage.opacity / 100 }}
        />
      )}
      <div
        ref={containerRef}
        aria-label={options && data ? "Generated QR code" : undefined}
        className="neon-live-code relative"
      />
      {showScanMePill && (
        <span className="relative text-xs font-bold" style={{ color: design.fgColor }}>
          SCAN ME
        </span>
      )}
      {businessLabel && (
        <span className="relative text-xs font-bold" style={{ color: design.fgColor }}>
          {businessLabel}
        </span>
      )}
    </div>
  ) : (
    <div
      className={cn(
        "relative mx-auto flex aspect-[3/4] w-full max-w-[340px] flex-col overflow-hidden rounded-lg border border-primary/50 p-4",
      )}
      style={{ backgroundColor: poster.backgroundColor, color: poster.textColor }}
    >
      {poster.backgroundImage.url ? (
        <img
          src={poster.backgroundImage.url}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ opacity: poster.backgroundImage.opacity / 100 }}
        />
      ) : null}
      <div className="relative z-10 flex h-full flex-col items-center justify-between gap-3 text-center">
        <div className="flex w-full flex-col items-center">
          {caption ? (
            <p
              className="mb-1 max-w-full truncate font-display text-[9px] font-semibold tracking-[0.2em]"
              style={{ color: design.caption.color }}
            >
              {caption}
            </p>
          ) : null}
          <h3 className="line-clamp-2 max-w-full break-words font-display text-xl font-bold leading-tight">
            {poster.title}
          </h3>
          <p className="mt-1 line-clamp-3 max-w-[260px] text-xs leading-snug opacity-85">
            {poster.subtitle}
          </p>
        </div>
        <div className="flex w-full flex-1 items-center justify-center">
          <div
            className={cn(
              "relative flex w-[78%] max-w-[240px] flex-col items-center justify-center gap-1 overflow-hidden rounded-md border-2 p-1",
              frameClass(design.frame),
            )}
            style={{ backgroundColor: design.bgColor, borderColor: poster.accentColor }}
          >
            {showScanMePill ? (
              <span
                className="rounded-full px-3 py-0.5 font-display text-[9px] font-bold tracking-[0.2em]"
                style={{ background: design.caption.color, color: design.bgColor }}
              >
                SCAN ME
              </span>
            ) : null}
            <div className="relative aspect-square w-full overflow-hidden rounded-sm [&_canvas]:h-auto [&_canvas]:w-full">
              {design.bgImage.url ? (
                <img
                  src={design.bgImage.url}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  style={{ opacity: design.bgImage.opacity / 100 }}
                />
              ) : null}
              <div
                ref={containerRef}
                className="relative z-10"
                aria-label={options && data ? "Generated QR code" : undefined}
              />
            </div>
            {businessLabel ? (
              <span
                className="font-display text-[9px] font-bold tracking-[0.2em]"
                style={{ color: design.caption.color }}
              >
                {businessLabel}
              </span>
            ) : null}
          </div>
        </div>
        {poster.cta ? (
          <span
            className="max-w-full truncate rounded-full px-5 py-2 text-center font-display text-[11px] font-bold tracking-[0.08em]"
            style={{
              backgroundColor: poster.accentColor,
              color: getContrastingTextColor(poster.accentColor),
            }}
          >
            {poster.cta}
          </span>
        ) : null}
      </div>
    </div>
  );

  if (!options || !data) return <div className={previewClass}>{preview}</div>;

  const size =
    resolution === "custom"
      ? Math.max(256, Math.min(4096, customSize || 1024))
      : (RESOLUTIONS.find((r) => r.id === resolution)?.size ?? 1024);
  const selectedFormat = EXPORT_FORMATS.find((f) => f.id === format);
  if (!selectedFormat) return null;
  const transparentAllowed = !artwork && selectedFormat.alpha && !design.bgImage.url;
  const disabled = busy !== null || renderedOptions !== options;

  async function run(key: string, action: () => Promise<void>) {
    setBusy(key);
    try {
      await action();
    } finally {
      setBusy(null);
    }
  }

  const statusRow =
    status === "ready" ? (
      <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" /> Ready to download
      </span>
    ) : status === "checking" ? (
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking scannability…
      </span>
    ) : status === "needs-improvement" ? (
      <span className="flex items-center gap-1.5 text-xs font-medium text-amber-400">
        <TriangleAlert className="h-3.5 w-3.5" /> Scan could not be verified — test before sharing
      </span>
    ) : null;

  const isDownloadScreen = mode === "mobile-download";
  const downloadsPoster = isDownloadScreen && Boolean(artwork || showEditablePoster);

  function downloadPoster(saveCode = false) {
    if (!data) return;
    void run("poster", async () => {
      try {
        const saved = await exportPoster({ data, design, poster, filename: name });
        toast.success(`Saved ${saved}`);
        if (saveCode && onSave) {
          const thumbnail = await captureThumbnail();
          if (thumbnail) onSave(thumbnail);
        }
      } catch {
        toast.error("Poster download failed — please try again.");
      }
    });
  }

  const qrDownload = (
    <Button
      type="button"
      variant={isDownloadScreen ? "default" : "outline"}
      className={isDownloadScreen ? "bg-[#d9ff00] text-black hover:bg-[#d9ff00]" : undefined}
      onClick={() => {
        if (downloadsPoster) {
          downloadPoster(true);
          return;
        }
        void run("download", async () => {
          try {
            const saved = await exportQr({
              data,
              design: artwork ? designForPosterQr(design, size) : design,
              size,
              format,
              transparent: transparentAllowed && transparent,
              filename: name,
            });
            toast.success(`Saved ${saved}`);
            if (onSave && (format === "png" || format === "svg")) {
              const thumbnail = await captureThumbnail();
              if (thumbnail) onSave(thumbnail);
            }
          } catch {
            toast.error("Download failed — please try again.");
          }
        });
      }}
      disabled={disabled}
    >
      {busy === (downloadsPoster ? "poster" : "download") ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      {isDownloadScreen
        ? "Download"
        : `Download QR ${selectedFormat.label}${resolution !== "custom" ? ` · ${size}px` : ""}`}
    </Button>
  );

  return (
    <div className={previewClass}>
      {preview}
      {isDownloadScreen && downloadSlot && createPortal(qrDownload, downloadSlot)}
      {statusRow ? <div className="text-center">{statusRow}</div> : null}
      {renderError ? (
        <p role="alert" className="text-center text-sm text-destructive">
          {renderError}
        </p>
      ) : null}

      {/* Export controls */}
      <div className="qr-export-controls flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3">
        {isDownloadScreen && !downloadsPoster && (
          <div className="neon-export-segments">
            <fieldset>
              <legend>Format</legend>
              <div>
                {EXPORT_FORMATS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={format === item.id}
                    onClick={() => setFormat(item.id)}
                  >
                    {item.label === "JPEG" ? "JPG" : item.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Size</legend>
              <div>
                {RESOLUTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={resolution === item.id}
                    onClick={() => setResolution(item.id)}
                  >
                    {item.size} px
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}
        <div className={cn("grid grid-cols-2 gap-2", mode === "mobile-download" && "hidden")}>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Format</Label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className={selectClass}
              aria-label="Export format"
            >
              {EXPORT_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Resolution</Label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as typeof resolution)}
              className={selectClass}
              aria-label="Export resolution"
            >
              {RESOLUTIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
              <option value="custom">Custom…</option>
            </select>
          </div>
        </div>
        {resolution === "custom" ? (
          <Input
            type="number"
            min={256}
            max={4096}
            value={customSize}
            onChange={(e) => setCustomSize(Number(e.target.value))}
            placeholder="Pixels (256–4096)"
            className="h-9 bg-background"
            aria-label="Custom resolution in pixels"
          />
        ) : null}
        {transparentAllowed ? (
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={transparent}
              onChange={(e) => setTransparent(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Transparent background
          </label>
        ) : null}
        <div className="qr-filename flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">File name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-9 bg-background"
          />
        </div>
        <Button
          className={isDownloadScreen ? "neon-primary" : "qr-poster-download"}
          onClick={() => downloadPoster()}
          disabled={disabled}
        >
          {busy === "poster" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Download poster PNG
        </Button>
        {!isDownloadScreen && qrDownload}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() =>
              void run("copy-image", async () => {
                const ok = await copyQrImage(data, exportDesign, transparentAllowed && transparent);
                if (ok) toast.success("Image copied to clipboard");
                else toast.error("Copy failed — download instead.");
              })
            }
          >
            {busy === "copy-image" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ClipboardCopy className="h-4 w-4" />
            )}
            Copy image
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() =>
              void run("copy-content", async () => {
                const ok = await copyText(data);
                if (ok) toast.success("Copied content");
                else toast.error("Copy failed.");
              })
            }
          >
            {busy === "copy-content" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            Copy content
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() =>
              void run("save", async () => {
                try {
                  const thumbnail = await captureThumbnail();
                  if (!thumbnail) throw new Error("no thumbnail");
                  onSave?.(thumbnail);
                  toast.success("Saved to My QR Codes");
                } catch {
                  toast.error("Could not save — please try again.");
                }
              })
            }
          >
            {busy === "save" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save
          </Button>
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Poster PNG and QR PNG, SVG, JPEG, WebP or PDF — rendered in your browser.
      </p>
    </div>
  );
}
