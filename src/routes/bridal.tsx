import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/melora/PageShell";
import { BridalSection } from "@/components/melora/BridalSection";

export const Route = createFileRoute("/bridal")({
  head: () => ({
    meta: [
      { title: "Bridal · Melora Luxe — Bridal Makeup in Haridwar · Available Across India" },
      {
        name: "description",
        content:
          "Bespoke bridal makeup by Manisha Kumari for weddings, engagements and destination celebrations — based in Haridwar and available across India.",
      },
      { property: "og:title", content: "Bridal · Melora Luxe" },
      {
        property: "og:description",
        content:
          "Bespoke bridal makeup with a refined, comfortable and camera-ready finish — available for destination weddings across India.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Bridal · Melora Luxe" },
      {
        name: "twitter:description",
        content:
          "Bespoke bridal makeup with a refined, comfortable and camera-ready finish.",
      },
    ],
  }),
  component: BridalPage,
});

function BridalPage() {
  const navigate = useNavigate();
  return (
    <PageShell>
      <div className="pt-20 md:pt-24">
        <BridalSection onBook={() => navigate({ to: "/book" })} />
      </div>
    </PageShell>
  );
}
