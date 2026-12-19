import { useEffect, useMemo, useRef } from "react";
import { Link as RouterLink } from "@tanstack/react-router";
import {
  Contact,
  Facebook,
  Globe,
  IndianRupee,
  Instagram,
  Link,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  QrCode,
  Type,
  Wifi,
  Youtube,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ContentFields } from "@/components/qr/content-fields";
import { CustomizePanel } from "@/components/qr/customize-panel";
import { ImageUploader } from "@/components/qr/image-uploader";
import { PosterEditor } from "@/components/qr/poster-editor";
import { PosterPicker } from "@/components/qr/poster-picker";
import { getPosterArtwork } from "@/lib/qr-posters";
import { QrPreview } from "@/components/qr/qr-preview";
import { ThemeSwatchGrid } from "@/components/qr/theme-picker";
import { useStudio } from "@/components/qr/studio-context";
import { getTemplate, getTheme, THEMES, type QrDesign } from "@/lib/qr-config";
import { CONTENT_TYPES, getContentType, type ContentTypeId } from "@/lib/qr-content";
import { cn } from "@/lib/utils";

const CONTENT_ICONS: Record<ContentTypeId, LucideIcon> = {
  url: Globe,
  text: Type,
  email: Mail,
  phone: Phone,
  whatsapp: MessageCircle,
  wifi: Wifi,
  vcard: Contact,
  sms: MessageSquare,
  location: MapPin,
  youtube: Youtube,
  instagram: Instagram,
  facebook: Facebook,
  linkedin: Linkedin,
  upi: IndianRupee,
};

function StepHeading({
  step,
  children,
  suffix,
}: {
  step: number;
  children: string;
  suffix?: string;
}) {
  return (
    <h2 className="font-display text-sm font-semibold tracking-[0.2em] text-muted-foreground">
      {step} · {children}
      {suffix ? <span className="normal-case tracking-normal"> ({suffix})</span> : null}
    </h2>
  );
}

/** The full 4-step studio: content → style → customize → export. */
export function GeneratorStudio({
  initialTemplate,
  initialTheme,
  initialPoster,
}: {
  initialTemplate?: string;
  initialTheme?: string;
  initialPoster?: string;
}) {
  const studio = useStudio();
  const {
    templateId,
    themeId,
    contentType,
    values,
    design,
    poster,
    encoded,
    payloadError,
    options,
    selectTemplate,
    selectContentType,
    applyTheme,
    setValues,
    setDesign,
    setPoster,
    saveCode,
  } = studio;

  // Apply a template/theme arriving from /templates or /themes once on mount.
  const bootstrapped = useRef(false);
  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    if (initialTemplate && getTemplate(initialTemplate).id === initialTemplate) {
      selectTemplate(initialTemplate);
    } else if (initialTheme && getTheme(initialTheme).id === initialTheme) {
      applyTheme(getTheme(initialTheme));
    }
    if (getPosterArtwork(initialPoster)) {
      setPoster((current) => ({ ...current, artworkId: initialPoster ?? null }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const contentDef = getContentType(contentType);
  const activeTheme = getTheme(themeId);

  const captionText = design.caption.text.trim();
  const captionLabel = captionText
    ? design.caption.uppercase
      ? captionText.toUpperCase()
      : captionText
    : null;

  const filename = useMemo(
    () => `qrcraft-${poster.artworkId ?? templateId}-${themeId}`,
    [poster.artworkId, templateId, themeId],
  );

  function updateDesign(next: Partial<QrDesign>) {
    setDesign((d) => ({ ...d, ...next }));
  }

  function updatePoster(next: Partial<typeof poster>) {
    setPoster((current) => ({ ...current, ...next }));
  }

  function handleSave(thumbnail: string) {
    saveCode({
      name:
        getPosterArtwork(poster.artworkId)?.name || poster.title || captionLabel || contentDef.name,
      templateId,
      themeId,
      thumbnail,
      content: encoded ?? "",
      values,
      design,
      poster,
    });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="flex flex-col gap-10">
        {/* Step 1: content */}
        <section className="flex flex-col gap-3">
          <StepHeading step={1} suffix="14 types">
            CHOOSE CONTENT
          </StepHeading>
          <div className="flex flex-wrap gap-2">
            {CONTENT_TYPES.map((type) => {
              const Icon = CONTENT_ICONS[type.id] ?? Globe;
              const active = type.id === contentType;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => selectContentType(type.id)}
                  title={type.description}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {type.name}
                </button>
              );
            })}
          </div>
          <p className="text-sm text-muted-foreground">{contentDef.description}</p>
          <ContentFields
            fields={contentDef.fields}
            values={values}
            onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))}
          />
          {payloadError ? (
            <p className="text-sm text-destructive">{payloadError}</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Tip: typing “myshop.com” becomes{" "}
              <span className="text-foreground">https://myshop.com</span> automatically.
            </p>
          )}
        </section>

        {/* Step 2: style */}
        <section className="flex flex-col gap-3">
          <StepHeading step={2} suffix={`${THEMES.length} themes`}>
            PICK A STYLE
          </StepHeading>
          <ThemeSwatchGrid activeId={themeId} onPick={applyTheme} />
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>
              Using <span className="font-medium text-foreground">{activeTheme.name}</span>
            </span>
            <Button asChild variant="link" size="sm" className="h-auto p-0">
              <RouterLink to="/themes">Browse all themes →</RouterLink>
            </Button>
          </div>
        </section>

        {/* Step 3: customize the poster and its QR */}
        <section className="flex flex-col gap-4">
          <StepHeading step={3}>EDIT YOUR POSTER</StepHeading>
          <PosterPicker
            selected={poster.artworkId ?? null}
            onSelect={(artworkId) => updatePoster({ artworkId })}
          />
          {poster.artworkId ? (
            <p className="text-xs text-muted-foreground">
              The demo text is part of this artwork. Enter your link above to replace its QR, or
              switch to the editable poster to write your own text.
            </p>
          ) : (
            <PosterEditor poster={poster} onChange={updatePoster} />
          )}
          <h3 className="pt-2 font-display text-sm font-semibold tracking-[0.16em] text-muted-foreground">
            QR CODE APPEARANCE
          </h3>
          <CustomizePanel
            design={design}
            onChange={updateDesign}
            artworkMode={Boolean(poster.artworkId)}
          />
          <ImageUploader
            design={design}
            onChange={updateDesign}
            artworkMode={Boolean(poster.artworkId)}
          />
        </section>
      </div>

      {/* Live preview + exports */}
      <aside className="top-24 lg:sticky lg:self-start">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 text-center font-display text-sm font-semibold tracking-[0.2em] text-muted-foreground">
            LIVE POSTER PREVIEW
          </h2>
          <QrPreview
            options={options}
            data={encoded}
            design={design}
            poster={poster}
            caption={captionLabel}
            filename={filename}
            onSave={handleSave}
          />
          {options ? null : (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <QrCode className="h-4 w-4" />
              Fill in the fields to see your code.
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
