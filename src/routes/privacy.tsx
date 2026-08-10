import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout } from "@/components/melora/PolicyLayout";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Melora Luxe" },
      {
        name: "description",
        content: "How Melora Luxe collects, uses, and protects your personal information.",
      },
    ],
  }),
  component: () => (
    <PolicyLayout title="Privacy Policy" updated="March 2026">
      <p>
        Melora Luxe (“we”, “us”, “our”), operated by Manisha Kumari in Haridwar, respects
        your privacy. This policy explains what we collect, why, and how we care for it.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>Contact details you share via our booking form (name, phone, email, Instagram).</li>
        <li>Event details (date, city, venue, party size, look preferences).</li>
        <li>Optional inspiration images or notes you send us.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To respond to your enquiry and prepare a personalised quote.</li>
        <li>To coordinate your booking, travel, and studio scheduling.</li>
        <li>To send occasional editorial updates only if you opted in.</li>
      </ul>
      <h2>Sharing</h2>
      <p>
        We do not sell your data. We may share limited details with our on-day team
        (assistant artists, venue coordinators) strictly to deliver your booking.
      </p>
      <h2>Retention</h2>
      <p>
        Enquiry records are kept for up to 24 months for accounting and reference. You may
        request deletion at any time by writing to <a href="mailto:luxemelora@gmail.com">luxemelora@gmail.com</a>.
      </p>
      <h2>Your choices</h2>
      <p>
        Contact us to access, correct, or delete your data. We honour requests within 30 days.
      </p>
    </PolicyLayout>
  ),
});
