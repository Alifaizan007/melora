import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/melora/PageShell";
import { TransformationSection } from "@/components/melora/TransformationSection";

export const Route = createFileRoute("/transformation")({
  head: () => ({
    meta: [
      { title: "Transformation · Melora Luxe — Refined Before & After Makeup" },
      {
        name: "description",
        content:
          "See the Melora Luxe transformation approach — refined, camera-ready makeup that enhances your features without masking what makes you look like you.",
      },
      { property: "og:title", content: "Transformation · Melora Luxe" },
      {
        property: "og:description",
        content:
          "See a refined Melora transformation take shape — polished, balanced and still unmistakably you.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Transformation · Melora Luxe" },
      {
        name: "twitter:description",
        content:
          "See a refined Melora transformation take shape — polished, balanced and still unmistakably you.",
      },
    ],
  }),
  component: () => (
    <PageShell>
      <div className="pt-20 md:pt-24">
        <TransformationSection />
      </div>
    </PageShell>
  ),
});
