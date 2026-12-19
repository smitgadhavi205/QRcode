import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import type { QrPosterDesign } from "@/lib/qr-config";

function PosterColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={label}
          className="h-7 w-7 cursor-pointer rounded border border-border bg-transparent p-0.5"
        />
        <span className="font-mono text-[11px] uppercase text-muted-foreground">{value}</span>
      </div>
    </div>
  );
}

export function PosterEditor({
  poster,
  onChange,
}: {
  poster: QrPosterDesign;
  onChange: (next: Partial<QrPosterDesign>) => void;
}) {
  const backgroundInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function handleBackground(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file for the poster background.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose a background image smaller than 10 MB.");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          backgroundImage: { ...poster.backgroundImage, url: reader.result, name: file.name },
        });
      }
    };
    reader.onerror = () => setError("That background image could not be opened.");
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="poster-title" className="text-xs text-muted-foreground">
            Offer title
          </Label>
          <Input
            id="poster-title"
            value={poster.title}
            onChange={(event) => onChange({ title: event.target.value })}
            placeholder="Your offer title"
            maxLength={80}
            className="bg-card"
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="poster-subtitle" className="text-xs text-muted-foreground">
            Subtitle
          </Label>
          <Textarea
            id="poster-subtitle"
            value={poster.subtitle}
            onChange={(event) => onChange({ subtitle: event.target.value })}
            placeholder="Add a short supporting line"
            maxLength={160}
            className="min-h-20 bg-card"
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="poster-cta" className="text-xs text-muted-foreground">
            Call to action
          </Label>
          <Input
            id="poster-cta"
            value={poster.cta}
            onChange={(event) => onChange({ cta: event.target.value })}
            placeholder="e.g. Scan to claim"
            maxLength={40}
            className="bg-card"
          />
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <PosterColorField
          label="Poster background"
          value={poster.backgroundColor}
          onChange={(value) => onChange({ backgroundColor: value })}
        />
        <PosterColorField
          label="Poster text"
          value={poster.textColor}
          onChange={(value) => onChange({ textColor: value })}
        />
        <PosterColorField
          label="CTA color"
          value={poster.accentColor}
          onChange={(value) => onChange({ accentColor: value })}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={backgroundInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleBackground}
            aria-label="Choose poster background image"
          />
          <Button variant="outline" size="sm" onClick={() => backgroundInputRef.current?.click()}>
            <ImagePlus className="h-4 w-4" />
            {poster.backgroundImage.url ? "Replace poster image" : "Add poster image"}
          </Button>
          {poster.backgroundImage.url ? (
            <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
              <img
                src={poster.backgroundImage.url}
                alt="Poster background preview"
                className="h-8 w-8 rounded-md border border-border object-cover"
              />
              <span className="max-w-40 truncate">{poster.backgroundImage.name}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() =>
                  onChange({
                    backgroundImage: { ...poster.backgroundImage, url: null, name: null },
                  })
                }
                aria-label="Remove poster background image"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {poster.backgroundImage.url ? (
          <div className="flex items-center gap-3">
            <Label className="shrink-0 text-xs text-muted-foreground">Image strength</Label>
            <Slider
              value={[poster.backgroundImage.opacity]}
              min={10}
              max={100}
              step={1}
              onValueChange={([opacity]) => {
                if (opacity !== undefined) {
                  onChange({ backgroundImage: { ...poster.backgroundImage, opacity } });
                }
              }}
              aria-label="Poster image strength"
            />
            <span className="w-10 text-right text-xs text-muted-foreground">
              {poster.backgroundImage.opacity}%
            </span>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Use a photo or artwork behind the poster text and code.
          </p>
        )}
      </div>
    </div>
  );
}
