import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { StudioProvider } from "@/components/qr/studio-context";
import { MobileGallery, MobileGenerator } from "@/components/qr/mobile-studio";
import { TEMPLATES, THEMES } from "@/lib/qr-config";
import { POSTER_ARTWORKS, NEON_POSTER_ARTWORKS } from "@/lib/qr-posters";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  location: { pathname: "/generator", search: {} as Record<string, string> },
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    "aria-label": label,
  }: {
    children: ReactNode;
    to: string;
    "aria-label"?: string;
  }) => (
    <a href={to} aria-label={label}>
      {children}
    </a>
  ),
  useLocation: () => mocks.location,
  useNavigate: () => mocks.navigate,
}));
vi.mock("@/components/qr/mini-qr", () => ({ MiniQr: () => null }));
vi.mock("@/components/qr/image-uploader", () => ({ ImageUploader: () => null }));
vi.mock("@/components/qr/customize-panel", () => ({ CustomizePanel: () => null }));
vi.mock("@/components/qr/qr-preview", () => ({
  QrPreview: ({
    data,
    mode,
    poster,
  }: {
    data: string | null;
    mode: string;
    poster: { artworkId: string | null };
  }) => (
    <output data-testid="preview" data-mode={mode} data-artwork={poster.artworkId}>
      {data}
    </output>
  ),
}));
beforeEach(() => {
  mocks.location.search = { theme: "gaming-neon" };
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Mobile creation flow", () => {
  it("requires valid content, preserves it through styling, preview and editing", () => {
    render(
      <StudioProvider>
        <MobileGenerator />
      </StudioProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Download/ }));
    expect(screen.queryByText("Your QR is ready")).not.toBeInTheDocument();
    expect(screen.getByTestId("preview")).toBeEmptyDOMElement();
    fireEvent.change(screen.getByRole("textbox", { name: "Website URL" }), {
      target: { value: "myshop.com" },
    });
    expect(screen.getByTestId("preview")).toHaveTextContent("https://myshop.com");
    fireEvent.change(screen.getByRole("textbox", { name: "Website URL" }), {
      target: { value: "myshop.com/new" },
    });
    expect(screen.getByTestId("preview")).toHaveTextContent("https://myshop.com/new");
    fireEvent.click(screen.getByRole("button", { name: "Generate QR" }));
    expect(screen.getByTestId("preview")).toHaveTextContent("https://myshop.com/new");
    fireEvent.click(screen.getByRole("button", { name: "Use #2edddd color" }));
    fireEvent.click(screen.getByRole("button", { name: "Preview QR" }));
    expect(screen.getByRole("heading", { name: "Your QR is ready" })).toBeInTheDocument();
    expect(screen.getByTestId("preview")).toHaveAttribute("data-mode", "mobile-download");
    fireEvent.click(screen.getByRole("button", { name: "Edit design" }));
    expect(screen.getByRole("textbox", { name: "Website URL" })).toHaveValue("myshop.com/new");
    expect(screen.getByRole("button", { name: "Use #2edddd color" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
  it("switches content fields when selecting Wi-Fi", () => {
    render(
      <StudioProvider>
        <MobileGenerator />
      </StudioProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Wi-Fi" }));
    expect(screen.queryByRole("textbox", { name: "Website URL" })).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Network name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/)).toBeInTheDocument();
  });
});

describe("Mobile gallery", () => {
  it("shows every poster below Create on the mobile home page", () => {
    render(
      <StudioProvider>
        <MobileGallery home />
      </StudioProvider>,
    );
    expect(screen.getByRole("link", { name: "Create QR code" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Discover QR Posters" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "QR styles" })).not.toBeInTheDocument();
    const collection = screen.getByRole("region", { name: "Poster collection" });
    expect(
      within(collection)
        .getAllByRole("link")
        .map((link) => link.getAttribute("aria-label")),
    ).toEqual(
      [...POSTER_ARTWORKS, ...NEON_POSTER_ARTWORKS].map((poster) => `Use ${poster.name} poster`),
    );
  });
  it("starts direct Create with style options, then generates the selected poster", () => {
    mocks.location.search = {};
    const view = render(
      <StudioProvider>
        <MobileGenerator />
      </StudioProvider>,
    );
    expect(screen.getByRole("heading", { name: "Choose your style" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Website URL" })).not.toBeInTheDocument();
    fireEvent.click(
      within(screen.getByRole("region", { name: "QR styles" })).getByRole("button", {
        name: /Neon City/,
      }),
    );
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: "/generator",
      search: { theme: "gaming-neon", poster: "neon-neon-city" },
    });
    mocks.location.search = { theme: "gaming-neon", poster: "neon-neon-city" };
    view.rerender(
      <StudioProvider>
        <MobileGenerator />
      </StudioProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Generate QR" }));
    expect(screen.getByTestId("preview")).toHaveAttribute("data-artwork", "neon-neon-city");
    expect(screen.getByTestId("preview")).toBeEmptyDOMElement();
    fireEvent.change(screen.getByRole("textbox", { name: "Website URL" }), {
      target: { value: "myshop.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Generate QR" }));
    expect(screen.getByTestId("preview")).toHaveTextContent("https://myshop.com");
    expect(screen.getByTestId("preview")).toHaveAttribute("data-artwork", "neon-neon-city");
    expect(screen.getByRole("button", { name: "Use Minimal Black style" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Use Gaming Neon style" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    fireEvent.click(screen.getByRole("button", { name: "Use Gaming Neon style" }));
    expect(screen.getByRole("button", { name: "Use Gaming Neon style" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Preview QR" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit design" }));
    expect(screen.getByRole("button", { name: "Use Gaming Neon style" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    mocks.location.search = {};
    view.rerender(
      <StudioProvider>
        <MobileGenerator />
      </StudioProvider>,
    );
    expect(screen.getByRole("heading", { name: "Choose your style" })).toBeInTheDocument();
  });
  it("combines filters and search and opens the chosen theme in the generator", () => {
    render(
      <StudioProvider>
        <MobileGallery />
      </StudioProvider>,
    );
    const gallery = screen.getByRole("region", { name: "QR styles" });
    expect(within(gallery).getAllByRole("button")).toHaveLength(10);
    fireEvent.click(screen.getByRole("button", { name: "Neon" }));
    expect(within(gallery).getAllByRole("button")).toHaveLength(3);
    fireEvent.change(screen.getByRole("textbox", { name: "Search styles" }), {
      target: { value: "city" },
    });
    expect(within(gallery).getAllByRole("button")).toHaveLength(1);
    fireEvent.click(within(gallery).getByRole("button"));
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: "/generator",
      search: { theme: "gaming-neon", poster: "neon-neon-city" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Search styles" }), {
      target: { value: "missing" },
    });
    expect(screen.getByText("No styles found")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(within(gallery).getAllByRole("button")).toHaveLength(10);
  });
  it("includes every poster, template and theme and searches the full collection", () => {
    render(
      <StudioProvider>
        <MobileGallery />
      </StudioProvider>,
    );
    const collection = screen.getByRole("region", { name: "Full QR collection" });
    const panel = () => within(collection).getByRole("tabpanel");
    expect(
      within(panel())
        .getAllByRole("link")
        .map((link) => link.getAttribute("aria-label")),
    ).toEqual(
      [...POSTER_ARTWORKS, ...NEON_POSTER_ARTWORKS].map((poster) => `Use ${poster.name} poster`),
    );
    fireEvent.click(within(collection).getByRole("tab", { name: /Templates/ }));
    expect(within(panel()).getAllByRole("button")).toHaveLength(TEMPLATES.length);
    fireEvent.click(within(panel()).getByRole("button", { name: /Restaurant Menu/ }));
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/generator", search: { template: "menu" } });
    fireEvent.click(within(collection).getByRole("tab", { name: /Themes/ }));
    expect(within(panel()).getAllByRole("button")).toHaveLength(THEMES.length);
    fireEvent.change(screen.getByRole("textbox", { name: "Search full QR collection" }), {
      target: { value: "Nature" },
    });
    expect(within(panel()).getAllByRole("button")).toHaveLength(1);
    fireEvent.click(within(panel()).getByRole("button", { name: "Use Nature theme" }));
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/generator", search: { theme: "forest" } });
  });
});
