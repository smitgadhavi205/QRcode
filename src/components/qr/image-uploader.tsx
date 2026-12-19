import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import type { QrDesign } from "@/lib/qr-config";

/** Step 3 image controls: center logo (size, spacing, shape) + background image. */
export function ImageUploader({
  design,
  onChange,
  artworkMode = false,
}: {
  design: QrDesign;
  onChange: (next: Partial<QrDesign>) => void;
  artworkMode?: boolean;
}) {
  const logoRef = useRef<HTMLInputElement>(null);
  const bgRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function readFile(file: File, apply: (url: string) => void) {
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (PNG, JPG, SVG…).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose an image smaller than 10 MB.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const url = reader.result;
      const image = new Image();
      image.onload = () => apply(url);
      image.onerror = () => setError("That image could not be opened. Try PNG, JPG or SVG.");
      image.src = url;
    };
    reader.onerror = () => setError("That image could not be read. Please try again.");
    reader.readAsDataURL(file);
  }

  function handleLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) readFile(file, (url) => onChange({ logo: { ...design.logo, url, name: file.name } }));
    event.target.value = "";
  }

  function handleBg(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file)
      readFile(file, (url) => onChange({ bgImage: { ...design.bgImage, url, name: file.name } }));
    event.target.value = "";
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {/* Logo */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={logoRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleLogo}
          />
          <Button variant="outline" size="sm" onClick={() => logoRef.current?.click()}>
            <ImagePlus className="h-4 w-4" />
            {design.logo.url ? "Replace logo" : "Upload logo"}
          </Button>
          {design.logo.url ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <img
                src={design.logo.url}
                alt="Logo preview"
                className="h-8 w-8 rounded-md border border-border object-contain"
              />
              <span className="max-w-40 truncate">{design.logo.name}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onChange({ logo: { ...design.logo, url: null, name: null } })}
                aria-label="Remove logo"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Appears in the center of the code.</p>
          )}
        </div>
        {design.logo.url ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Label className="shrink-0 text-xs text-muted-foreground">Size</Label>
              <Slider
                value={[design.logo.size]}
                min={0.15}
                max={0.45}
                step={0.01}
                onValueChange={([s]) => {
                  if (s !== undefined) onChange({ logo: { ...design.logo, size: s } });
                }}
                aria-label="Logo size"
              />
              <span className="w-10 text-right text-xs text-muted-foreground">
                {Math.round(design.logo.size * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Label className="shrink-0 text-xs text-muted-foreground">Spacing</Label>
              <Slider
                value={[design.logo.margin]}
                min={0}
                max={16}
                step={1}
                onValueChange={([m]) => {
                  if (m !== undefined) onChange({ logo: { ...design.logo, margin: m } });
                }}
                aria-label="Logo spacing"
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Background image */}
      {!artworkMode && (
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={bgRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleBg}
            />
            <Button variant="outline" size="sm" onClick={() => bgRef.current?.click()}>
              <ImagePlus className="h-4 w-4" />
              {design.bgImage.url ? "Replace background" : "Upload background"}
            </Button>
            {design.bgImage.url ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <img
                  src={design.bgImage.url}
                  alt="Background preview"
                  className="h-8 w-8 rounded-md border border-border object-cover"
                />
                <span className="max-w-40 truncate">{design.bgImage.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({ bgImage: { ...design.bgImage, url: null, name: null } })
                  }
                  aria-label="Remove background image"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Faintly shown behind the dots.</p>
            )}
          </div>
          {design.bgImage.url ? (
            <div className="flex items-center gap-3">
              <Label className="shrink-0 text-xs text-muted-foreground">Opacity</Label>
              <Slider
                value={[design.bgImage.opacity]}
                min={5}
                max={80}
                step={1}
                onValueChange={([o]) => {
                  if (o !== undefined) onChange({ bgImage: { ...design.bgImage, opacity: o } });
                }}
                aria-label="Background opacity"
              />
              <span className="w-10 text-right text-xs text-muted-foreground">
                {design.bgImage.opacity}%
              </span>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
