import { createFileRoute } from "@tanstack/react-router";
import { ThemeStudio } from "@/components/qr/theme-studio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ThemenStudio — QR Code Theme Studio" },
      {
        name: "description",
        content:
          "Create your own QR poster with botanical, luxury, vintage, wedding and minimal styles. Customize, preview and download directly in your browser.",
      },
      { property: "og:title", content: "ThemenStudio — QR Code Theme Studio" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <main className="studio-page">
      <ThemeStudio />
    </main>
  );
}
