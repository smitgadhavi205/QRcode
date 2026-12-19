import type { ReactNode } from "react";
import { getPosterThumbSrc, type PosterArtwork } from "@/lib/qr-posters";

export function ArtworkPoster({
  artwork,
  children,
  thumbnail = false,
  priority = false,
}: {
  artwork: PosterArtwork;
  children: ReactNode;
  /** Use the lightweight thumbnail + lazy loading when rendering gallery cards. */
  thumbnail?: boolean;
  /** Eagerly load above-the-fold gallery thumbnails with high fetch priority. */
  priority?: boolean;
}) {
  const thumbSrc = getPosterThumbSrc(artwork);
  const useProgressivePlaceholder = !thumbnail && !artwork.crop && thumbSrc !== artwork.src;
  const imgWidth = artwork.crop
    ? artwork.crop.sourceWidth
    : thumbnail
      ? 360
      : artwork.width;
  const imgHeight = artwork.crop
    ? artwork.crop.sourceHeight
    : thumbnail
      ? 640
      : artwork.height;
  const eager = !thumbnail || priority;

  return (
    <div
      className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-lg border border-border bg-muted/30"
      style={{
        aspectRatio: `${artwork.width}/${artwork.height}`,
        ...(useProgressivePlaceholder
          ? {
              backgroundImage: `url("${thumbSrc}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : {}),
      }}
    >
      <img
        src={thumbnail ? thumbSrc : artwork.src}
        alt={`${artwork.name} poster artwork`}
        width={imgWidth}
        height={imgHeight}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "low"}
        className="absolute inset-0 h-full w-full"
        style={
          artwork.crop
            ? {
                width: `${(artwork.crop.sourceWidth / artwork.crop.width) * 100}%`,
                height: `${(artwork.crop.sourceHeight / artwork.crop.height) * 100}%`,
                left: `${(-artwork.crop.x / artwork.crop.width) * 100}%`,
                top: `${(-artwork.crop.y / artwork.crop.height) * 100}%`,
                maxWidth: "none",
                right: "auto",
                bottom: "auto",
              }
            : undefined
        }
      />
      <div
        className="absolute flex items-center justify-center overflow-hidden bg-white text-center text-[10px] text-black [&_canvas]:block [&_canvas]:h-auto [&_canvas]:w-full [&_img]:block [&_img]:h-auto [&_img]:w-full"
        style={{
          left: `${(artwork.qr.x / artwork.width) * 100}%`,
          top: `${(artwork.qr.y / artwork.height) * 100}%`,
          width: `${(artwork.qr.size / artwork.width) * 100}%`,
          aspectRatio: "1",
        }}
      >
        {children}
      </div>
    </div>
  );
}
