import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Options } from "qr-code-styling";

import { QrPreview } from "@/components/qr/qr-preview";
import { buildQrOptions, defaultDesign, getTheme, posterForTheme } from "@/lib/qr-config";

const mocks = vi.hoisted(() => ({
  construct: vi.fn(),
  raw: vi.fn(),
  validate: vi.fn(),
  exportPoster: vi.fn(),
  exportQr: vi.fn(),
}));

vi.mock("qr-code-styling", () => ({
  default: class {
    options: Options;
    constructor(options: Options) {
      mocks.construct(options);
      this.options = options;
    }
    append(container: HTMLElement) {
      const canvas = document.createElement("canvas");
      canvas.dataset["payload"] = this.options.data;
      container.appendChild(canvas);
    }
    getRawData() {
      return mocks.raw();
    }
  },
}));
vi.mock("@/lib/qr-validate", () => ({ validateQrBlob: mocks.validate }));
vi.mock("@/lib/qr-export", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/qr-export")>()),
  exportPoster: mocks.exportPoster,
  exportQr: mocks.exportQr,
}));

const design = defaultDesign();
const props = {
  design,
  poster: posterForTheme(getTheme("classic")),
  caption: null,
  filename: "test-code",
};
const data = "https://example.com";
function preview(payload: string | null) {
  return (
    <QrPreview
      {...props}
      data={payload}
      options={payload ? buildQrOptions({ data: payload, design }) : null}
    />
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.raw.mockResolvedValue(new Blob(["qr"], { type: "image/png" }));
  mocks.validate.mockResolvedValue({ ok: true, decoded: data });
});
afterEach(cleanup);

describe("QR preview lifecycle", () => {
  it("downloads the complete artwork from the heading and removes the standalone QR button", async () => {
    const headingActions = document.createElement("div");
    const poster = { ...props.poster, artworkId: "ivory-gold-botanical" };
    mocks.exportPoster.mockResolvedValue("test-code-poster.png");
    render(
      <QrPreview
        {...props}
        mode="mobile-download"
        downloadSlot={headingActions}
        poster={poster}
        data={data}
        options={buildQrOptions({ data, design })}
      />,
    );

    await screen.findByText("Ready to download");
    fireEvent.click(within(headingActions).getByRole("button", { name: "Download" }));
    await waitFor(() =>
      expect(mocks.exportPoster).toHaveBeenCalledWith({
        data,
        design,
        poster,
        filename: "test-code",
      }),
    );
    expect(mocks.exportQr).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /Download QR/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Download poster PNG" })).toHaveClass("neon-primary");
  });

  it("generates and validates after initially empty input, including clearing and re-entering", async () => {
    const view = render(preview(null));
    expect(mocks.construct).not.toHaveBeenCalled();
    view.rerender(preview(data));
    await screen.findByText("Ready to download");
    expect(view.container.querySelectorAll("canvas")).toHaveLength(1);
    expect(screen.getByRole("button", { name: /Download QR/ })).toBeEnabled();
    view.rerender(preview(null));
    expect(view.container.querySelector("canvas")).toBeNull();
    view.rerender(preview(data));
    await screen.findByText("Ready to download");
    expect(view.container.querySelectorAll("canvas")).toHaveLength(1);
  });

  it("keeps the selected artwork visible before, during, and after QR content is entered", async () => {
    const poster = { ...props.poster, artworkId: "ivory-gold-botanical" };
    const artworkPreview = (payload: string | null) => (
      <QrPreview
        {...props}
        mode="mobile-editor"
        poster={poster}
        data={payload}
        options={payload ? buildQrOptions({ data: payload, design }) : null}
      />
    );
    const view = render(artworkPreview(null));
    const artwork = screen.getByRole("img", { name: /poster artwork/ });
    expect(view.container.querySelector("canvas")).toBeNull();

    view.rerender(artworkPreview(data));
    await screen.findByText("Ready to download");
    expect(screen.getByRole("img", { name: /poster artwork/ })).toBe(artwork);
    expect(view.container.querySelector("canvas")?.dataset["payload"]).toBe(data);

    view.rerender(artworkPreview(null));
    expect(screen.getByRole("img", { name: /poster artwork/ })).toBe(artwork);
    expect(view.container.querySelector("canvas")).toBeNull();
  });

  it("handles oversized content and recovers on the next edit", async () => {
    mocks.construct.mockImplementationOnce(() => {
      throw new Error("code length overflow");
    });
    const view = render(preview("too long"));
    await screen.findByRole("alert");
    expect(screen.getByRole("button", { name: /Download QR/ })).toBeDisabled();
    view.rerender(preview(data));
    await screen.findByText("Ready to download");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("ignores a stale render when content changes before generation finishes", async () => {
    let finish!: (blob: Blob) => void;
    mocks.raw.mockReturnValueOnce(
      new Promise<Blob>((resolve) => {
        finish = resolve;
      }),
    );
    const view = render(preview("old"));
    await waitFor(() => expect(mocks.raw).toHaveBeenCalledTimes(1));
    view.rerender(preview(data));
    await screen.findByText("Ready to download");
    await act(async () => {
      finish(new Blob(["old"]));
    });
    expect(view.container.querySelectorAll("canvas")).toHaveLength(1);
    expect(view.container.querySelector("canvas")?.dataset["payload"]).toBe(data);
  });

  it("renders the QR onto a poster immediately before validation encoding finishes", async () => {
    let finish!: (blob: Blob) => void;
    mocks.raw.mockReturnValueOnce(
      new Promise<Blob>((resolve) => {
        finish = resolve;
      }),
    );
    const poster = { ...props.poster, artworkId: "ivory-gold-botanical" };
    const view = render(
      <QrPreview
        {...props}
        poster={poster}
        data={data}
        options={buildQrOptions({ data, design })}
      />,
    );
    const img = screen.getByRole("img", { name: /poster artwork/ });
    expect(img).toHaveAttribute("src", "/posters/ivory-gold-botanical.webp");
    expect(img).toHaveAttribute("loading", "eager");
    await waitFor(() =>
      expect(view.container.querySelector("canvas")?.dataset["payload"]).toBe(data),
    );
    expect(screen.getByText("Checking scannability…")).toBeInTheDocument();
    await act(async () => {
      finish(new Blob(["qr"], { type: "image/png" }));
    });
    await screen.findByText("Ready to download");
  });

  it("does not report ready when the decoded payload differs", async () => {
    mocks.validate.mockResolvedValue({ ok: true, decoded: "different content" });
    render(preview(data));
    await screen.findByText(/Scan could not be verified/);
    expect(screen.queryByText("Ready to download")).toBeNull();
  });
});
