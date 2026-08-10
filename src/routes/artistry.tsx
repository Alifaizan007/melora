import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/melora/PageShell";
import { ArtistrySection } from "@/components/melora/ArtistrySection";

export const Route = createFileRoute("/artistry")({
  head: () => ({
    meta: [
      { title: "Artistry · Melora Luxe — Bridal & Occasion Makeup" },
      {
        name: "description",
        content:
          "Explore the Melora Luxe approach to bridal and occasion makeup — skin-first preparation, refined technique and destination bookings across India.",
      },
      { property: "og:title", content: "Artistry · Melora Luxe" },
      {
        property: "og:description",
        content:
          "Skin-first bridal and occasion makeup by Manisha Kumari, created to feel refined in person, camera-ready and unmistakably you.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Artistry · Melora Luxe" },
      {
        name: "twitter:description",
        content:
          "Skin-first bridal and occasion makeup by Manisha Kumari, created to feel refined in person, camera-ready and unmistakably you.",
      },
    ],
  }),
  component: () => (
    <PageShell>
      <div className="pt-20 md:pt-24">
        <ArtistrySection />
      </div>
    </PageShell>
  ),
});
