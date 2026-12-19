import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import {
  buildQrOptions,
  designForTheme,
  getTemplate,
  getTheme,
  posterForTheme,
  type QrDesign,
  type QrPosterDesign,
  type QrStyleTheme,
  type QrTemplate,
} from "@/lib/qr-config";
import { buildContentPayload, getContentType, type ContentTypeId } from "@/lib/qr-content";
import type { Options } from "qr-code-styling";
import type { SavedCode } from "@/lib/qr-saved";
import { designForPosterQr } from "@/lib/qr-posters";

interface StudioContextValue {
  templateId: string;
  themeId: string;
  /** What the QR encodes — driven by templates or manual selection. */
  contentType: ContentTypeId;
  values: Record<string, string>;
  design: QrDesign;
  poster: QrPosterDesign;
  /** The resolved template object for templateId. */
  template: QrTemplate;
  encoded: string | null;
  payloadError: string | null;
  options: Options | null;
  selectTemplate: (id: string) => void;
  selectContentType: (id: ContentTypeId) => void;
  applyTheme: (theme: QrStyleTheme) => void;
  setValues: Dispatch<SetStateAction<Record<string, string>>>;
  setDesign: Dispatch<SetStateAction<QrDesign>>;
  setPoster: Dispatch<SetStateAction<QrPosterDesign>>;
  saved: SavedCode[];
  saveCode: (code: Omit<SavedCode, "id" | "createdAt" | "favorite">) => void;
  removeCode: (id: string) => void;
  toggleFavorite: (id: string) => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [templateId, setTemplateId] = useState("custom");
  const [contentType, setContentType] = useState<ContentTypeId>("url");
  const [themeId, setThemeId] = useState("classic");
  const [values, setValues] = useState<Record<string, string>>(() => ({
    ...getContentType("url").defaults,
  }));
  const [design, setDesign] = useState<QrDesign>(() => designForTheme(getTheme("classic")));
  const [poster, setPoster] = useState<QrPosterDesign>(() => posterForTheme(getTheme("classic")));
  const [saved, setSaved] = useState<SavedCode[]>([]);

  const template = getTemplate(templateId);

  const payload = useMemo(() => buildContentPayload(contentType, values), [contentType, values]);
  const encoded = "data" in payload && payload.data.length > 0 ? payload.data : null;
  const payloadError = "error" in payload ? payload.error : null;

  const options = useMemo(
    () =>
      encoded
        ? buildQrOptions({
            data: encoded,
            design: poster.artworkId ? designForPosterQr(design) : design,
            size: 1024,
          })
        : null,
    [encoded, design, poster.artworkId],
  );

  const applyTheme = (theme: QrStyleTheme) => {
    setThemeId(theme.id);
    setPoster((previous) => posterForTheme(theme, previous));
    setDesign((d) =>
      designForTheme(theme, { logo: d.logo, bgImage: d.bgImage, caption: { ...d.caption } }),
    );
  };

  const selectContentType = (id: ContentTypeId) => {
    setTemplateId("custom");
    setContentType(id);
    setValues((prev) => ({ ...getContentType(id).defaults, ...prev }));
  };

  const selectTemplate = (id: string) => {
    const next = getTemplate(id);
    const theme = getTheme(next.themeId);
    setTemplateId(id);
    setContentType(next.contentType);
    setValues({ ...getContentType(next.contentType).defaults, ...next.values });
    applyTheme(theme);
    const posterDefaults = posterForTheme(theme, poster);
    setPoster({
      ...posterDefaults,
      title: next.name.toUpperCase(),
      subtitle: next.tagline,
      cta: next.caption || posterDefaults.cta,
    });
  };

  const saveCode = (code: Omit<SavedCode, "id" | "createdAt" | "favorite">) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setSaved((prev) => [
      { ...code, id, createdAt: Date.now(), favorite: false },
      ...prev.filter(
        (c) =>
          c.content !== code.content ||
          c.themeId !== code.themeId ||
          c.poster?.artworkId !== code.poster?.artworkId,
      ),
    ]);
  };

  const removeCode = (id: string) => setSaved((prev) => prev.filter((c) => c.id !== id));

  const toggleFavorite = (id: string) =>
    setSaved((prev) => prev.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c)));

  return (
    <StudioContext.Provider
      value={{
        templateId,
        themeId,
        contentType,
        values,
        design,
        poster,
        template,
        encoded,
        payloadError,
        options,
        selectTemplate,
        selectContentType,
        applyTheme,
        setValues,
        setDesign,
        setPoster,
        saved,
        saveCode,
        removeCode,
        toggleFavorite,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used inside <StudioProvider>");
  return ctx;
}
