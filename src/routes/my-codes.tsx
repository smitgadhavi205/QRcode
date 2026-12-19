import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Heart, QrCode, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useStudio } from "@/components/qr/studio-context";
import { downloadSavedCode } from "@/lib/qr-saved";
import { getTheme } from "@/lib/qr-config";
import { toast } from "sonner";
import { exportPoster } from "@/lib/qr-export";
import { getPosterArtwork } from "@/lib/qr-posters";

export const Route = createFileRoute("/my-codes")({
  head: () => ({
    meta: [
      { title: "My QR Codes — ThemenStudio" },
      {
        name: "description",
        content:
          "Your saved QR codes from this session — download them again, mark favorites, or clear the list.",
      },
      { property: "og:title", content: "My QR Codes — ThemenStudio" },
      {
        property: "og:description",
        content: "Re-download, favorite or remove the QR codes you saved this session.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyCodesPage,
});

function MyCodesPage() {
  const { saved, removeCode, toggleFavorite } = useStudio();

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16">
      <section className="pt-10 pb-8">
        <p className="mb-3 font-display text-xs font-semibold tracking-[0.3em] text-primary">
          SAVED CODES
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">My QR Codes</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Everything here lives in this browser tab only — it clears when you close the page.
          Download the ones you want to keep.
        </p>
      </section>

      {saved.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border px-6 py-20 text-center">
          <QrCode className="h-10 w-10 text-muted-foreground/50" />
          <p className="max-w-sm text-sm text-muted-foreground">
            Nothing saved yet. Create a code in the generator and press{" "}
            <span className="text-foreground">Save</span> to pin it here.
          </p>
          <Button asChild>
            <Link to="/generator">Open the generator</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((code) => {
            const theme = getTheme(code.themeId);
            return (
              <div
                key={code.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div className="overflow-hidden rounded-xl border border-border/50 bg-background p-2">
                  <img
                    src={code.thumbnail}
                    alt={`${code.name} QR code`}
                    className="w-full rounded-lg"
                  />
                </div>
                <div>
                  <p className="font-display text-sm font-semibold">{code.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {theme.name} · {new Date(code.createdAt).toLocaleTimeString()}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted-foreground/80">{code.content}</p>
                </div>
                {code.poster ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void exportPoster({
                        data: code.content,
                        design: code.design,
                        poster: code.poster!,
                        filename: code.name,
                      }).then(
                        () => toast.success("Poster downloaded"),
                        () => toast.error("Poster download failed. Please try again."),
                      )
                    }
                  >
                    <Download className="h-4 w-4" />
                    {getPosterArtwork(code.poster.artworkId)?.name ?? "Download poster"}
                  </Button>
                ) : null}
                <div className="mt-auto grid grid-cols-3 gap-2">
                  <Button
                    size="sm"
                    onClick={() =>
                      void downloadSavedCode(code).then(
                        () => toast.success("Downloaded"),
                        () => toast.error("Download failed — please try again."),
                      )
                    }
                  >
                    <Download className="h-4 w-4" />
                    PNG
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleFavorite(code.id)}
                    aria-label={code.favorite ? "Remove favorite" : "Mark favorite"}
                    className={code.favorite ? "text-primary" : undefined}
                  >
                    <Heart className="h-4 w-4" fill={code.favorite ? "currentColor" : "none"} />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      removeCode(code.id);
                      toast.success("Removed");
                    }}
                    aria-label={`Delete ${code.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
