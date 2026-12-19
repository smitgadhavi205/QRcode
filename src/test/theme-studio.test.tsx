import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { StudioProvider } from "@/components/qr/studio-context";
import { ThemeStudio } from "@/components/qr/theme-studio";
import { POSTER_ARTWORKS } from "@/lib/qr-posters";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/components/qr/image-uploader", () => ({ ImageUploader: () => null }));
vi.mock("@/components/qr/qr-preview", () => ({
  QrPreview: ({ data, poster }: { data: string | null; poster: { artworkId: string } }) => (
    <output data-testid="live-preview" data-artwork={poster.artworkId}>
      {data}
    </output>
  ),
}));

afterEach(cleanup);

describe("Theme studio", () => {
  it.each([
    {
      category: "Gaming",
      count: POSTER_ARTWORKS.filter((item) => item.category === "Gaming").length,
      name: "Foggy Dockside Commando",
      id: "bgmi-foggy-dockside",
      query: "helicopter",
    },
    {
      category: "Urban",
      count: POSTER_ARTWORKS.filter((item) => item.category === "Urban").length,
      name: "Pink Sports Car Sunset",
      id: "urban-pink-sports-car",
      query: "nightclub",
    },
  ])(
    "filters $category posters and keeps the selected poster when searching",
    ({ category, count, name, id, query }) => {
      render(
        <StudioProvider>
          <ThemeStudio />
        </StudioProvider>,
      );
      fireEvent.click(screen.getByRole("button", { name: category }));
      expect(screen.getAllByRole("button", { name: /^Use .+ poster$/ })).toHaveLength(count);
      fireEvent.click(screen.getByRole("button", { name: `Use ${name} poster` }));
      fireEvent.change(screen.getByRole("textbox", { name: "Search poster styles" }), {
        target: { value: query },
      });
      expect(screen.getAllByRole("button", { name: /^Use .+ poster$/ })).toHaveLength(1);
      expect(screen.getByTestId("live-preview")).toHaveAttribute("data-artwork", id);
    },
  );

  it("updates the preview payload from the entered link and searches BGMI by name", () => {
    render(
      <StudioProvider>
        <ThemeStudio />
      </StudioProvider>,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Enter your link" }), {
      target: { value: "myshop.com" },
    });
    expect(screen.getByTestId("live-preview")).toHaveTextContent("https://myshop.com");
    fireEvent.change(screen.getByRole("textbox", { name: "Search poster styles" }), {
      target: { value: "BGMI" },
    });
    expect(screen.getAllByRole("button", { name: /^Use .+ poster$/ })).toHaveLength(12);
  });
});
