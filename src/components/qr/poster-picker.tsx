import { useState } from "react";
import { getPosterThumbSrc, POSTER_ARTWORKS, preloadPosterImage } from "@/lib/qr-posters";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function PosterPicker({
  selected,
  onSelect,
}: {
  selected?: string | null;
  onSelect: (id: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const artworks = POSTER_ARTWORKS.filter((item) =>
    `${item.name} ${item.category ?? "Business"} ${item.id}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Choose from {POSTER_ARTWORKS.length} poster designs. Your content replaces the sample QR.
      </p>
      <Input
        aria-label="Search poster designs"
        placeholder="Search poster designs…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="grid max-h-[640px] grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-3 lg:grid-cols-5">
        {artworks.map((artwork, index) => (
          <button
            key={artwork.id}
            type="button"
            aria-pressed={selected === artwork.id}
            aria-label={`Use ${artwork.name} poster`}
            onClick={() => onSelect(artwork.id)}
            onMouseEnter={() => preloadPosterImage(artwork.src)}
            onFocus={() => preloadPosterImage(artwork.src)}
            onPointerDown={() => preloadPosterImage(artwork.src)}
            className={cn(
              "overflow-hidden rounded-lg border-2 bg-card text-left transition hover:border-primary/60",
              selected === artwork.id ? "border-primary" : "border-border",
            )}
          >
            <img
              src={getPosterThumbSrc(artwork)}
              alt=""
              width={artwork.crop ? artwork.width : 360}
              height={artwork.crop ? artwork.height : 640}
              loading={index < 10 ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={index < 5 ? "high" : "auto"}
              className="aspect-[941/1672] w-full bg-muted/30 object-contain"
            />
            <span className="block px-2 py-2 text-xs font-medium">{artwork.name}</span>
          </button>
        ))}
      </div>
      {!artworks.length && (
        <p className="text-sm text-muted-foreground">No poster designs match your search.</p>
      )}
      <button
        type="button"
        onClick={() => onSelect(null)}
        aria-pressed={!selected}
        className="self-start rounded-md border border-border px-3 py-2 text-xs hover:border-primary"
      >
        Use editable poster instead
      </button>
    </div>
  );
}
