import { createFileRoute } from "@tanstack/react-router";
import { PolicyLayout } from "@/components/melora/PolicyLayout";

export const Route = createFileRoute("/booking-policy")({
  head: () => ({
    meta: [
      { title: "Booking Policy — Melora Luxe" },
      {
        name: "description",
        content: "Advance, cancellation, rescheduling and outstation policy for Melora Luxe bookings.",
      },
    ],
  }),
  component: () => (
    <PolicyLayout title="Booking Policy" updated="March 2026">
      <h2>Advance</h2>
      <p>
        Dates are held on a first-confirmed basis. A non-refundable advance is required to
        block your event date. The exact amount is shared with your quotation.
      </p>
      <h2>Balance</h2>
      <p>
        The remaining balance is payable on or before the event day via bank transfer or UPI.
        A receipt is issued for every payment.
      </p>
      <h2>Rescheduling</h2>
      <p>
        A booking may be rescheduled once, subject to calendar availability, provided we
        receive written notice at least 14 days before the original date. The advance carries
        forward to the new date.
      </p>
      <h2>Cancellation</h2>
      <p>
        Advances are non-refundable. If a booking is cancelled by us for reasons within our
        control, the advance is refunded in full within 7 business days.
      </p>
      <h2>Outstation</h2>
      <p>
        For outstation bookings, travel and stay are billed at actuals or a mutually agreed
        allowance, invoiced alongside the service fee.
      </p>
      <h2>On the day</h2>
      <p>
        Please ensure a well-lit space, seating, and a clean flat surface for the kit. A
        trial before the event is available on request and quoted separately.
      </p>
    </PolicyLayout>
  ),
});
