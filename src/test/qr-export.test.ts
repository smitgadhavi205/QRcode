import { Blob as NodeBlob } from "node:buffer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultDesign } from "@/lib/qr-config";
import { renderQrBlob, renderPosterBlob } from "@/lib/qr-export";
import { POSTER_ARTWORKS, NEON_POSTER_ARTWORKS } from "@/lib/qr-posters";
import { getTheme, posterForTheme } from "@/lib/qr-config";

const mocks = vi.hoisted(() => ({ options: vi.fn(), raw: vi.fn() }));
vi.mock("qr-code-styling", () => ({
  default: class {
    constructor(options: unknown) {
      mocks.options(options);
    }
    getRawData(format: string) {
      return mocks.raw(format);
    }
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("Blob", NodeBlob);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("QR exports", () => {
  it.each([...POSTER_ARTWORKS, ...NEON_POSTER_ARTWORKS])(
    "replaces the demo QR and preserves native dimensions for $name",
    async (artwork) => {
      mocks.raw.mockResolvedValue(new Blob(["qr"], { type: "image/png" }));
      const context = { fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() };
      let outputCanvas: { width: number; height: number } | undefined;
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
        context as unknown as CanvasRenderingContext2D,
      );
      vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
        this: HTMLCanvasElement,
        callback,
      ) {
        outputCanvas = { width: this.width, height: this.height };
        callback(new Blob(["poster"], { type: "image/png" }));
      });
      vi.stubGlobal(
        "Image",
        class {
          onload?: () => void;
          set src(_value: string) {
            queueMicrotask(() => this.onload?.());
          }
        },
      );
      vi.stubGlobal("URL", { createObjectURL: () => "blob:test", revokeObjectURL: vi.fn() });
      const poster = { ...posterForTheme(getTheme("classic")), artworkId: artwork.id };
      await renderPosterBlob({
        data: "https://example.com/new",
        design: { ...defaultDesign(), transparentBg: true },
        poster,
        filename: "test",
      });
      expect(outputCanvas?.width).toBe(artwork.width);
      expect(outputCanvas?.height).toBe(artwork.height);
      expect(context.drawImage.mock.calls[0]?.slice(1)).toEqual(
        artwork.crop
          ? [
              artwork.crop.x,
              artwork.crop.y,
              artwork.crop.width,
              artwork.crop.height,
              0,
              0,
              artwork.width,
              artwork.height,
            ]
          : [0, 0, artwork.width, artwork.height],
      );
      expect(context.fillRect).toHaveBeenCalledWith(
        artwork.qr.x,
        artwork.qr.y,
        artwork.qr.size,
        artwork.qr.size,
      );
      expect(context.drawImage.mock.calls[1]?.slice(1)).toEqual([
        artwork.qr.x,
        artwork.qr.y,
        artwork.qr.size,
        artwork.qr.size,
      ]);
      expect(mocks.options.mock.calls[0]?.[0].data).toBe("https://example.com/new");
      expect(mocks.options.mock.calls[0]?.[0].backgroundOptions.color).not.toBe("transparent");
    },
  );

  it("embeds an uploaded background beneath the QR in SVG exports", async () => {
    mocks.raw.mockResolvedValue(
      new NodeBlob(['<svg xmlns="http://www.w3.org/2000/svg"><path id="dots" /></svg>'], {
        type: "image/svg+xml",
      }),
    );
    const design = defaultDesign();
    design.bgImage = { url: "data:image/png;base64,background", name: "bg.png", opacity: 25 };
    const blob = await renderQrBlob("hello", design, 512, "svg", false);
    const svg = new DOMParser().parseFromString(await blob.text(), "image/svg+xml").documentElement;
    expect(Array.from(svg.children).map((child) => child.tagName)).toEqual([
      "rect",
      "image",
      "path",
    ]);
    expect(svg.querySelector("image")?.getAttribute("href")).toBe(design.bgImage.url);
    expect(svg.querySelector("image")?.getAttribute("opacity")).toBe("0.25");
    expect(svg.querySelector("rect")?.getAttribute("fill")).toBe(design.bgColor);
  });

  it("flattens transparent designs onto their background when exporting JPEG", async () => {
    mocks.raw.mockResolvedValue(new NodeBlob(["png"], { type: "image/png" }));
    const context = { fillStyle: "", fillRect: vi.fn(), drawImage: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback, mime) =>
      callback(new Blob(["jpeg"], { type: mime ?? "image/png" })),
    );
    vi.stubGlobal(
      "Image",
      class {
        onload?: () => void;
        set src(_value: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );
    vi.stubGlobal("URL", { createObjectURL: () => "blob:test", revokeObjectURL: vi.fn() });
    const design = { ...defaultDesign(), transparentBg: true };
    const blob = await renderQrBlob("hello", design, 512, "jpeg", true);
    expect(mocks.options.mock.calls[0]?.[0].backgroundOptions.color).toBe(design.bgColor);
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 512, 512);
    expect(blob.type).toBe("image/jpeg");
  });
});
