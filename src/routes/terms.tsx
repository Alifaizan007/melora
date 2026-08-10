import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout } from "@/components/melora/PolicyLayout";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Melora Luxe" },
      { name: "description", content: "The terms under which Melora Luxe services are offered." },
    ],
  }),
  component: () => (
    <PolicyLayout title="Terms of Service" updated="March 2026">
      <p>
        By engaging Melora Luxe you agree to the terms below. These terms complement the
        specific quotation and booking policy you receive for your event.
      </p>
      <h2>Services</h2>
      <p>
        We provide bridal, occasion, and editorial makeup artistry in Haridwar and select
        outstation locations. Every quotation is bespoke and confirmed in writing.
      </p>
      <h2>Booking</h2>
      <p>
        A date is reserved only when the agreed advance payment is received. Advances secure
        the calendar; the balance is due on or before the event date unless otherwise agreed.
      </p>
      <h2>Cancellation & rescheduling</h2>
      <p>
        Please see our <a href="/booking-policy">booking policy</a> for cancellation windows
        and reschedule terms.
      </p>
      <h2>Liability</h2>
      <p>
        We use professional-grade, hygienically maintained products. Clients must disclose
        allergies or skin sensitivities in advance. We are not liable for reactions caused
        by undisclosed conditions.
      </p>
      <h2>Imagery</h2>
      <p>
        With your explicit consent we may share look imagery on our portfolio. You may
        withhold or withdraw this consent at any time.
      </p>
      <h2>Contact</h2>
      <p>
        Questions? Write to <a href="mailto:luxemelora@gmail.com">luxemelora@gmail.com</a>.
      </p>
    </PolicyLayout>
  ),
});
