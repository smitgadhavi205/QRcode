import { matchesSearch } from "@/lib/search";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Compass,
  Crown,
  Eye,
  Flame,
  Gamepad2,
  Home,
  Image,
  IndianRupee,
  Instagram,
  Layers,
  Leaf,
  Link as LinkIcon,
  Pencil,
  Plus,
  QrCode,
  ScanLine,
  Search,
  Sparkles,
  Wifi,
  Zap,
} from "lucide-react";
import { useStudio } from "./studio-context";
import { MiniQr } from "./mini-qr";
import { QrPreview } from "./qr-preview";
import { ContentFields } from "./content-fields";
import { ImageUploader } from "./image-uploader";
import { CustomizePanel } from "./customize-panel";
import { ArtworkPoster } from "./artwork-poster";
import { TemplateTile } from "./template-tile";
import { FRAMES, getTheme, getTemplate, THEMES, TEMPLATES } from "@/lib/qr-config";
import { CONTENT_TYPES, getContentType } from "@/lib/qr-content";
import {
  getPosterArtwork,
  POSTER_ARTWORKS,
  NEON_POSTER_ARTWORKS,
  preloadPosterImage,
} from "@/lib/qr-posters";
import { cn } from "@/lib/utils";

const styles = [
  {
    name: "Neon City",
    theme: "gaming-neon",
    category: "Neon",
    description: "Cyber vibes, urban energy.",
    scene: "city",
    icon: Zap,
  },
  {
    name: "Sunset Beach",
    theme: "sunset",
    category: "Nature",
    description: "Chill, tropical, and vibrant.",
    scene: "sunset",
    icon: Leaf,
  },
  {
    name: "Tech Core",
    theme: "playstation",
    category: "Neon",
    description: "Futuristic and high-tech.",
    scene: "tech",
    icon: Zap,
  },
  {
    name: "Minimal Mono",
    theme: "classic",
    category: "Minimal",
    description: "Clean, simple, timeless.",
    scene: "minimal",
    icon: Layers,
  },
  {
    name: "Gaming Pixel",
    theme: "minecraft",
    category: "Gaming",
    description: "Retro style for gamers.",
    scene: "gaming",
    icon: Gamepad2,
  },
  {
    name: "Nature Leaf",
    theme: "forest",
    category: "Nature",
    description: "Organic, fresh, and modern.",
    scene: "nature",
    icon: Leaf,
  },
  {
    name: "GTA-Inspired",
    theme: "retro",
    category: "Gaming",
    description: "Retro · Neon · Bold",
    scene: "city",
    icon: Gamepad2,
  },
  {
    name: "Minimal",
    theme: "mono-round",
    category: "Minimal",
    description: "Clean · Simple · Modern",
    scene: "minimal",
    icon: Layers,
  },
  {
    name: "Tropical Beach",
    theme: "ocean",
    category: "Nature",
    description: "Chill · Summer · Vibrant",
    scene: "sunset",
    icon: Leaf,
  },
  {
    name: "Futuristic Cyber",
    theme: "gaming-neon",
    category: "Neon",
    description: "Tech · Sci-Fi · Futuristic",
    scene: "tech",
    icon: Zap,
  },
] as const;

const filters = [
  { name: "Trending", icon: Flame },
  { name: "Neon", icon: Zap },
  { name: "Minimal", icon: Layers },
  { name: "Nature", icon: Leaf },
  { name: "Gaming", icon: Gamepad2 },
];
const MOBILE_POSTERS = [...POSTER_ARTWORKS, ...NEON_POSTER_ARTWORKS];

function Doodle({ crown = false }: { crown?: boolean }) {
  return crown ? (
    <Crown className="neon-crown" aria-hidden="true" />
  ) : (
    <span className="neon-doodle" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function MobileBottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="neon-bottom-nav" aria-label="Mobile navigation">
      {[
        { to: "/", label: "Home", icon: Home },
        { to: "/templates", label: "Explore", icon: Compass },
        { to: "/generator", label: "Create", icon: Plus },
        { to: "/my-codes", label: "My Codes", icon: QrCode },
      ].map(({ to, label, icon: Icon }) => {
        const active = pathname === to || (to === "/templates" && pathname === "/themes");
        return (
          <Link
            key={to}
            to={to}
            search={{}}
            aria-current={active ? "page" : undefined}
            className={cn(active && "is-active", to === "/generator" && "neon-create-nav")}
          >
            <span>
              <Icon strokeWidth={1.7} />
            </span>
            <b>{label}</b>
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileGallery({
  home = false,
  choosing = false,
}: {
  home?: boolean;
  choosing?: boolean;
}) {
  const studio = useStudio();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Trending");
  const visible = styles.filter(
    (item) =>
      (filter === "Trending" || filter === item.category) &&
      matchesSearch(`${item.name} ${item.description}`, query),
  );
  const featured = visible;
  function choose(themeId: string, name: string) {
    const artworkId = `neon-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    studio.applyTheme(getTheme("classic"));
    studio.setPoster((current) => ({ ...current, artworkId }));
    void navigate({ to: "/generator", search: { theme: themeId, poster: artworkId } });
  }
  return (
    <main className={cn("neon-page", home ? "neon-home" : "neon-explore")}>
      {home ? (
        <section className="neon-hero">
          <div className="neon-hero-copy">
            <Doodle />
            <h1>
              Your QR.
              <br />
              <em>Your vibe.</em>
            </h1>
            <Doodle crown />
          </div>
          <div className="neon-orbit" aria-hidden="true">
            <QrCode strokeWidth={2.4} />
            <span />
          </div>
          <p>
            Create stunning, creative QR codes that
            <br className="neon-wide-break" /> match your style, brand, or mood.
          </p>
          <Link to="/generator" search={{}} className="neon-primary">
            <QrCode /> Create QR code <ArrowRight />
          </Link>
        </section>
      ) : (
        <header className="neon-page-heading">
          <h1>
            {choosing ? (
              <>
                Choose your <em>style</em>
              </>
            ) : (
              <>
                Explore <em>styles</em>
              </>
            )}
            <Doodle />
          </h1>
          <p>
            {choosing
              ? "Pick a poster, template, or QR style. Then add your content to generate it."
              : "Discover stunning QR designs for any vibe."}
          </p>
        </header>
      )}
      {home ? (
        <div className="neon-section-heading">
          <h2>Discover QR Posters</h2>
          <Link to="/templates">
            See all <ArrowRight />
          </Link>
        </div>
      ) : (
        <>
          <label className="neon-search">
            <Search />
            <input
              aria-label="Search styles"
              placeholder="Search styles"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="neon-filters" aria-label="Style categories">
            {filters.map(({ name, icon: Icon }) => (
              <button
                key={name}
                type="button"
                aria-pressed={filter === name}
                onClick={() => setFilter(name)}
              >
                <Icon />
                {name}
              </button>
            ))}
          </div>
        </>
      )}
      {home ? (
        <MobileCollection postersOnly />
      ) : (
        <>
          <section className="neon-style-grid" aria-label="QR styles">
            {featured.map((item) => (
              <button
                type="button"
                key={item.name}
                className="neon-style-card"
                onClick={() => choose(item.theme, item.name)}
              >
                <div className={`neon-scene neon-scene-${item.scene}`}>
                  {item.scene === "city" && (
                    <div className="neon-buildings" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                  )}
                  {item.scene === "sunset" && (
                    <>
                      <span className="neon-sun" />
                      <span className="neon-palm">✦</span>
                    </>
                  )}
                  {item.scene === "gaming" && (
                    <Gamepad2 className="neon-scene-icon" aria-hidden="true" />
                  )}
                  {item.scene === "nature" && (
                    <Leaf className="neon-scene-icon" aria-hidden="true" />
                  )}
                  <MiniQr theme={getTheme(item.theme)} size={256} className="neon-card-code" />
                </div>
                <div className="neon-card-caption">
                  <item.icon />
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </div>
                  <span className="neon-select">
                    {!home && <span>Select</span>}
                    <ArrowRight />
                  </span>
                </div>
              </button>
            ))}
          </section>
          {!featured.length && (
            <div className="neon-empty">
              <Search />
              <h2>No styles found</h2>
              <p>Try a different search or category.</p>
              <button
                type="button"
                className="neon-outline"
                onClick={() => {
                  setQuery("");
                  setFilter("Trending");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          <MobileCollection />
        </>
      )}
    </main>
  );
}

function MobileCollection({ postersOnly = false }: { postersOnly?: boolean }) {
  const studio = useStudio();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"posters" | "templates" | "themes">("posters");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const source = tab === "posters" ? MOBILE_POSTERS : tab === "templates" ? TEMPLATES : THEMES;
  const categories = ["All", ...new Set(source.map((item) => item.category ?? "Business"))];
  const matches = (item: { name: string; category?: string; id: string; tagline?: string }) =>
    (category === "All" || (item.category ?? "Business") === category) &&
    matchesSearch(
      `${item.name} ${item.category ?? "Business"} ${item.id} ${item.tagline ?? ""}`,
      query,
    );
  const posters = MOBILE_POSTERS.filter(matches);
  const templates = TEMPLATES.filter(matches);
  const themes = THEMES.filter(matches);
  const count =
    tab === "posters" ? posters.length : tab === "templates" ? templates.length : themes.length;
  function chooseTemplate(id: string) {
    studio.setPoster((current) => ({ ...current, artworkId: null }));
    void navigate({ to: "/generator", search: { template: id } });
  }
  function chooseTheme(id: string) {
    studio.setPoster((current) => ({ ...current, artworkId: null }));
    void navigate({ to: "/generator", search: { theme: id } });
  }
  return (
    <section
      className={cn("neon-full-collection", postersOnly && "neon-home-posters")}
      aria-label={postersOnly ? "Home posters" : "Full QR collection"}
    >
      {!postersOnly && (
        <>
          <div className="neon-section-heading">
            <h2>Find your next vibe</h2>
            <Layers />
          </div>
          <p className="neon-collection-description">
            Every poster, template, and theme. Ready to make yours.
          </p>
          <div className="neon-catalog-tabs" role="tablist" aria-label="Collection type">
            {(
              [
                { id: "posters", label: "Posters", count: MOBILE_POSTERS.length },
                { id: "templates", label: "Templates", count: TEMPLATES.length },
                { id: "themes", label: "Themes", count: THEMES.length },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                id={`catalog-${item.id}`}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                aria-controls="neon-catalog-panel"
                onClick={() => {
                  setTab(item.id);
                  setCategory("All");
                }}
              >
                <span>{item.label}</span>
                <b>{item.count}</b>
              </button>
            ))}
          </div>
        </>
      )}
      <label className="neon-search">
        <Search />
        <input
          aria-label="Search full QR collection"
          placeholder={`Search all ${tab}…`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="neon-filters neon-catalog-categories" aria-label="Collection categories">
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        role={postersOnly ? "region" : "tabpanel"}
        id="neon-catalog-panel"
        aria-label={postersOnly ? "Poster collection" : undefined}
        aria-labelledby={postersOnly ? undefined : `catalog-${tab}`}
      >
        <p className="neon-result-count" aria-live="polite">
          {count} {tab}
          {query.trim() ? ` matching “${query.trim()}”` : ""}
        </p>
        {tab === "posters" && (
          <div className="neon-poster-collection">
            {posters.map((item, index) => (
              <Link
                key={item.id}
                to="/generator"
                search={{ poster: item.id }}
                aria-label={`Use ${item.name} poster`}
                onMouseEnter={() => preloadPosterImage(item.src)}
                onFocus={() => preloadPosterImage(item.src)}
                onPointerDown={() => preloadPosterImage(item.src)}
              >
                <ArtworkPoster artwork={item} thumbnail priority={index < 4}>
                  <MiniQr theme={getTheme("classic")} size={192} className="w-full" />
                </ArtworkPoster>
                <span>
                  {item.name}
                  <ArrowRight />
                </span>
              </Link>
            ))}
          </div>
        )}
        {tab === "templates" && (
          <div className="neon-template-collection">
            {templates.map((item) => (
              <TemplateTile key={item.id} template={item} onUse={chooseTemplate} />
            ))}
          </div>
        )}
        {tab === "themes" && (
          <div className="neon-style-grid neon-theme-collection">
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                className="neon-style-card"
                onClick={() => chooseTheme(item.id)}
                aria-label={`Use ${item.name} theme`}
              >
                <div className="neon-theme-preview" style={{ background: item.background }}>
                  <MiniQr theme={item} size={192} />
                </div>
                <div className="neon-card-caption">
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.category}</p>
                  </div>
                  <span className="neon-select">
                    <ArrowRight />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
        {count === 0 && (
          <div className="neon-empty">
            <Search />
            <p>No {tab} match your search.</p>
            <button
              className="neon-outline"
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Reset collection filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export function MobileGenerator() {
  const studio = useStudio();
  const location = useLocation();
  const search = location.search as { theme?: string; template?: string; poster?: string };
  const hasSelection = Boolean(
    (search.theme && getTheme(search.theme).id === search.theme) ||
    (search.template && getTemplate(search.template).id === search.template) ||
    (search.poster && getPosterArtwork(search.poster)),
  );
  const [step, setStep] = useState(() => (studio.encoded ? 1 : 0));
  const [downloadSlot, setDownloadSlot] = useState<HTMLDivElement | null>(null);
  const bootstrapped = useRef("");
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const key = JSON.stringify(search);
    if (bootstrapped.current === key) return;
    bootstrapped.current = key;
    if (!hasSelection) return;
    setStep(studio.encoded ? 1 : 0);
    if (search.template && getTemplate(search.template).id === search.template) {
      studio.selectTemplate(search.template);
      studio.setPoster((current) => ({ ...current, artworkId: null }));
    } else if (search.theme && getTheme(search.theme).id === search.theme) {
      studio.applyTheme(getTheme(search.theme));
      studio.setPoster((current) => ({ ...current, artworkId: null }));
    }
    if (search.poster && getPosterArtwork(search.poster)) {
      // Poster artwork is the selected style; its QR starts with a neutral white background.
      studio.applyTheme(getTheme("classic"));
      studio.setPoster((current) => ({ ...current, artworkId: search.poster ?? null }));
    }
    // The query is applied once; subsequent edits belong to the user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  const goTo = (next: number) => {
    if (next > 0 && !studio.encoded) {
      setStep(0);
      requestAnimationFrame(() =>
        contentRef.current?.querySelector<HTMLInputElement>("input")?.focus(),
      );
      return;
    }
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const save = (thumbnail: string) =>
    studio.saveCode({
      name:
        getPosterArtwork(studio.poster.artworkId)?.name ?? `${getTheme(studio.themeId).name} QR`,
      templateId: studio.templateId,
      themeId: studio.themeId,
      content: studio.encoded ?? "",
      values: studio.values,
      design: studio.design,
      poster: studio.poster,
      thumbnail,
    });
  const qr = (
    <QrPreview
      mode={step === 2 ? "mobile-download" : "mobile-editor"}
      downloadSlot={downloadSlot}
      showEditablePoster={Boolean(search.template)}
      options={studio.options}
      data={studio.encoded}
      design={studio.design}
      poster={studio.poster}
      caption={null}
      filename={`qr-studio-${studio.themeId}`}
      onSave={save}
    />
  );

  if (!hasSelection) return <MobileGallery choosing />;

  return (
    <main className={cn("neon-page neon-editor", step === 2 && "neon-download")}>
      <header className="neon-page-heading neon-editor-heading">
        {step === 2 && (
          <button
            className="neon-back"
            type="button"
            onClick={() => goTo(1)}
            aria-label="Back to design"
          >
            <ArrowLeft />
          </button>
        )}
        <div className={step === 2 ? "neon-download-heading-row" : undefined}>
          <h1>
            {step === 2 ? "Your QR is ready" : "Create your QR"}
            <Doodle />
          </h1>
          {step === 2 && <div ref={setDownloadSlot} />}
        </div>
        {step === 2 && <p>Made to match your vibe</p>}
      </header>
      {step !== 2 && (
        <nav className="neon-steps" aria-label="Creation steps">
          {["Content", "Customize", "Download"].map((label, index) => (
            <button
              key={label}
              type="button"
              aria-current={step === index ? "step" : undefined}
              className={cn(step === index && "is-active", index < step && "is-complete")}
              onClick={() => goTo(index)}
            >
              <span>{index < step ? <Check /> : index + 1}</span>
              {label}
            </button>
          ))}
        </nav>
      )}
      {step !== 2 && (
        <div className="neon-selected-design">
          <Layers />
          <div>
            <span>Selected design</span>
            <strong>
              {getPosterArtwork(studio.poster.artworkId)?.name ?? getTheme(studio.themeId).name}
            </strong>
          </div>
          <Link to="/generator" search={{}}>
            Change style
          </Link>
        </div>
      )}
      {step !== 2 && (
        <div ref={contentRef} className="neon-content-form">
          <div className="neon-section-heading">
            <h2>QR Type</h2>
            <span>Choose what your QR will do</span>
          </div>
          <div className="neon-content-types">
            {[
              { id: "url", label: "Link", icon: LinkIcon },
              { id: "upi", label: "UPI", icon: IndianRupee },
              { id: "wifi", label: "Wi-Fi", icon: Wifi },
              { id: "instagram", label: "Instagram", icon: Instagram },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={studio.contentType === id}
                onClick={() => studio.selectContentType(id as typeof studio.contentType)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </div>
          <details className="neon-more-types">
            <summary>
              More QR types <ChevronDown />
            </summary>
            <div>
              {CONTENT_TYPES.filter(
                (type) => !["url", "upi", "wifi", "instagram"].includes(type.id),
              ).map((type) => (
                <button
                  key={type.id}
                  type="button"
                  aria-pressed={studio.contentType === type.id}
                  onClick={() => studio.selectContentType(type.id)}
                >
                  {type.name}
                </button>
              ))}
            </div>
          </details>
          <ContentFields
            fields={getContentType(studio.contentType).fields}
            values={studio.values}
            onChange={(key, value) => studio.setValues((current) => ({ ...current, [key]: value }))}
          />
          {studio.payloadError && (
            <p className="neon-field-error" role="alert">
              {studio.payloadError}
            </p>
          )}
        </div>
      )}
      <div className="neon-editor-preview" key={step === 2 ? "download" : "edit"}>
        {qr}
      </div>
      {step === 0 ? (
        <>
          <div className="neon-content-tip">
            <ScanLine />
            <p>
              One code. Endless possibilities.<span>Add your content, then make it yours.</span>
            </p>
          </div>
          <button className="neon-primary" type="button" onClick={() => goTo(1)}>
            Generate QR <ArrowRight />
          </button>
        </>
      ) : (
        <>
          {step === 1 && (
            <>
              <section className="neon-design-controls" aria-label="Customize design">
                <div className="neon-control-row">
                  <h2>
                    <Image />
                    Background style
                  </h2>
                  <div className="neon-background-choices">
                    {["gaming-neon", "playstation", "classic", "minecraft"].map((id) => (
                      <button
                        key={id}
                        type="button"
                        aria-label={`Use ${getTheme(id).name} style`}
                        aria-pressed={studio.themeId === id}
                        className={`neon-swatch-${id}`}
                        onClick={() => studio.applyTheme(getTheme(id))}
                      >
                        {studio.themeId === id && <Check />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="neon-control-row">
                  <h2>
                    <Sparkles />
                    Color
                  </h2>
                  <div className="neon-colors">
                    {["#c6ff39", "#a537ff", "#ee55ef", "#2edddd", "#ff9d49"].map((color) => (
                      <button
                        key={color}
                        type="button"
                        style={{ background: color }}
                        aria-label={`Use ${color} color`}
                        aria-pressed={
                          !studio.design.gradientEnabled && studio.design.fgColor === color
                        }
                        onClick={() =>
                          studio.setDesign((current) => ({
                            ...current,
                            fgColor: color,
                            cornerSquareColor: color,
                            cornerDotColor: color,
                            gradientEnabled: false,
                          }))
                        }
                      />
                    ))}
                    <input
                      type="color"
                      aria-label="Custom QR color"
                      value={studio.design.fgColor}
                      onChange={(event) =>
                        studio.setDesign((current) => ({
                          ...current,
                          fgColor: event.target.value,
                          cornerSquareColor: event.target.value,
                          cornerDotColor: event.target.value,
                          gradientEnabled: false,
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="neon-control-row">
                  <h2>
                    <ScanLine />
                    Frame
                  </h2>
                  <div className="neon-frame-choices">
                    {FRAMES.map((frame) => (
                      <button
                        key={frame.id}
                        type="button"
                        title={frame.name}
                        aria-label={`${frame.name} frame`}
                        aria-pressed={studio.design.frame === frame.id}
                        onClick={() =>
                          studio.setDesign((current) => ({ ...current, frame: frame.id }))
                        }
                      >
                        <span className={`neon-frame-${frame.id}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <details className="neon-extra-controls">
                  <summary>
                    <Layers />
                    Logo & advanced design
                    <ChevronDown />
                  </summary>
                  <ImageUploader
                    design={studio.design}
                    onChange={(next) => studio.setDesign((current) => ({ ...current, ...next }))}
                    artworkMode={!!studio.poster.artworkId}
                  />
                  <CustomizePanel
                    design={studio.design}
                    onChange={(next) => studio.setDesign((current) => ({ ...current, ...next }))}
                    artworkMode={!!studio.poster.artworkId}
                  />
                  <div className="neon-all-themes">
                    {THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        aria-pressed={theme.id === studio.themeId}
                        onClick={() => studio.applyTheme(theme)}
                      >
                        {theme.name}
                      </button>
                    ))}
                  </div>
                </details>
              </section>
              <button className="neon-primary" type="button" onClick={() => goTo(2)}>
                <Eye />
                Preview QR
                <ArrowRight />
              </button>
            </>
          )}
          {step === 2 && (
            <>
              <button
                className="neon-outline neon-edit-design"
                type="button"
                onClick={() => goTo(1)}
              >
                <Pencil />
                Edit design
              </button>
              <p className="neon-scan-tip">
                <ScanLine />
                Scan test recommended
              </p>
            </>
          )}
        </>
      )}
    </main>
  );
}
