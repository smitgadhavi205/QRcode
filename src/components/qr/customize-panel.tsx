import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { EYE_DOT_STYLES, EYE_STYLES, FRAMES, PATTERNS, type QrDesign } from "@/lib/qr-config";
import { cn } from "@/lib/utils";

const selectClass = "h-9 rounded-md border border-input bg-card px-2.5 text-sm";

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="h-7 w-7 cursor-pointer rounded border border-border bg-transparent p-0.5"
        />
        <span className="font-mono text-[11px] uppercase text-muted-foreground">{value}</span>
      </div>
    </div>
  );
}

/** Step 3 controls: colors, gradient, pattern, eyes, frame, margin, caption. */
export function CustomizePanel({
  design,
  onChange,
  artworkMode = false,
}: {
  design: QrDesign;
  onChange: (next: Partial<QrDesign>) => void;
  artworkMode?: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      {/* Colors */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <ColorField
          label="Dot color"
          value={design.fgColor}
          onChange={(v) => onChange({ fgColor: v, cornerSquareColor: v })}
        />
        <ColorField
          label="Background"
          value={design.bgColor}
          onChange={(v) => onChange({ bgColor: v })}
        />
      </div>

      {/* Gradient */}
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
        <label className="flex items-center justify-between text-sm">
          <span className="font-medium">Gradient dots</span>
          <input
            type="checkbox"
            checked={design.gradientEnabled}
            onChange={(e) => onChange({ gradientEnabled: e.target.checked })}
            className="h-4 w-4 accent-primary"
          />
        </label>
        {design.gradientEnabled ? (
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
            <ColorField
              label="Second color"
              value={design.gradientTo}
              onChange={(v) => onChange({ gradientTo: v, cornerDotColor: v })}
            />
            <div className="flex items-center gap-3">
              <Label className="shrink-0 text-xs text-muted-foreground">Angle</Label>
              <Slider
                value={[design.gradientRotation]}
                min={0}
                max={360}
                step={5}
                onValueChange={([deg]) => {
                  if (deg !== undefined) onChange({ gradientRotation: deg });
                }}
                aria-label="Gradient angle"
              />
              <span className="w-10 text-right text-xs text-muted-foreground">
                {design.gradientRotation}°
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {/* Shape & eyes */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Pattern</Label>
          <select
            value={design.pattern}
            onChange={(e) => onChange({ pattern: e.target.value as QrDesign["pattern"] })}
            className={selectClass}
            aria-label="Pattern"
          >
            {PATTERNS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Eye style</Label>
          <select
            value={design.cornerSquareType}
            onChange={(e) =>
              onChange({ cornerSquareType: e.target.value as QrDesign["cornerSquareType"] })
            }
            className={selectClass}
            aria-label="Eye style"
          >
            {EYE_STYLES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Eye dots</Label>
          <select
            value={design.cornerDotType}
            onChange={(e) =>
              onChange({ cornerDotType: e.target.value as QrDesign["cornerDotType"] })
            }
            className={selectClass}
            aria-label="Eye dots"
          >
            {EYE_DOT_STYLES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Frame */}
      {!artworkMode && (
        <>
          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground">Frame</Label>
            <div className="flex flex-wrap gap-2">
              {FRAMES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  title={f.description}
                  onClick={() => onChange({ frame: f.id })}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    design.frame === f.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          {/* Quiet zone */}
          <div className="flex items-center gap-3">
            <Label className="shrink-0 text-xs text-muted-foreground">Quiet zone</Label>
            <Slider
              value={[design.margin]}
              min={0}
              max={24}
              step={1}
              onValueChange={([m]) => {
                if (m !== undefined) onChange({ margin: m });
              }}
              aria-label="Quiet zone"
            />
            <span className="w-6 text-right text-xs text-muted-foreground">{design.margin}</span>
          </div>

          {/* Caption */}
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
            <Label className="text-xs text-muted-foreground">Caption text (optional)</Label>
            <input
              value={design.caption.text}
              onChange={(e) => onChange({ caption: { ...design.caption, text: e.target.value } })}
              placeholder="e.g. SCAN TO RATE US"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              aria-label="Caption text"
            />
            <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Label className="shrink-0 text-xs text-muted-foreground">Size</Label>
                <Slider
                  value={[design.caption.size]}
                  min={28}
                  max={90}
                  step={2}
                  onValueChange={([s]) => {
                    if (s !== undefined) onChange({ caption: { ...design.caption, size: s } });
                  }}
                  aria-label="Caption size"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={design.caption.uppercase}
                    onChange={(e) =>
                      onChange({ caption: { ...design.caption, uppercase: e.target.checked } })
                    }
                    className="h-4 w-4 accent-primary"
                  />
                  Uppercase
                </label>
                <ColorField
                  label="Color"
                  value={design.caption.color}
                  onChange={(v) => onChange({ caption: { ...design.caption, color: v } })}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
