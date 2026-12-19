import { useEffect, useRef, useState } from "react";
import type QRCodeStyling from "qr-code-styling";

import { buildQrOptions, designForTheme, type QrStyleTheme } from "@/lib/qr-config";
import { cn } from "@/lib/utils";

const PREVIEW_DATA = "https://qrcraft.app/preview";

let qrLibPromise: Promise<typeof import("qr-code-styling").default> | null = null;
function getQrCodeStyling() {
  if (!qrLibPromise) {
    qrLibPromise = import("qr-code-styling").then((m) => m.default);
  }
  return qrLibPromise;
}

const miniQrCache = new Map<string, Promise<string | null>>();

function getCachedMiniQrUrl(theme: QrStyleTheme, size: number): Promise<string | null> {
  const key = `${theme.id}:${size}`;
  const existing = miniQrCache.get(key);
  if (existing) return existing;

  const pending = getQrCodeStyling()
    .then(async (Impl) => {
      if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return null;
      const qr = new Impl(
        buildQrOptions({
          data: PREVIEW_DATA,
          design: designForTheme(theme),
          size,
          margin: Math.round(size / 32),
        }),
      );
      const raw = await qr.getRawData("png");
      if (!raw) return null;
      const blob =
        raw instanceof Blob ? raw : new Blob([raw as unknown as BlobPart], { type: "image/png" });
      return URL.createObjectURL(blob);
    })
    .catch(() => null);

  miniQrCache.set(key, pending);
  return pending;
}

/**
 * A small, static QR code rendered in a theme — used for template and theme
 * gallery cards so every tile shows a real, scannable-looking code.
 */
export function MiniQr({
  theme,
  size = 112,
  className,
}: {
  theme: QrStyleTheme;
  size?: number;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = rootRef.current;
    if (visible || !el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let alive = true;
    let qr: QRCodeStyling | null = null;
    const host = canvasHostRef.current;
    setSrc(null);

    void getCachedMiniQrUrl(theme, size).then(async (url) => {
      if (!alive) return;
      if (url) {
        setSrc(url);
        return;
      }
      const Impl = await getQrCodeStyling();
      if (!alive || !host) return;
      qr = new Impl(
        buildQrOptions({
          data: PREVIEW_DATA,
          design: designForTheme(theme),
          size,
          margin: Math.round(size / 32),
        }),
      );
      host.replaceChildren();
      qr.append(host);
    });

    return () => {
      alive = false;
      qr = null;
      host?.replaceChildren();
    };
  }, [theme, size, visible]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        "[&_canvas]:block [&_canvas]:h-auto [&_canvas]:w-full [&_img]:block [&_img]:h-auto [&_img]:w-full",
        className,
      )}
    >
      {src ? (
        <img src={src} alt="" width={size} height={size} decoding="async" />
      ) : (
        <div ref={canvasHostRef} />
      )}
    </div>
  );
}
