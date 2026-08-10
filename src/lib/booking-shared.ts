// Shared enums/constants used by both the customer /book form and the admin app.

export const SERVICE_OPTIONS = [
  { slug: "bridal", label: "Bridal Makeup" },
  { slug: "party", label: "Party Makeup" },
  { slug: "hd", label: "HD Makeup" },
  { slug: "airbrush", label: "Airbrush Makeup" },
  { slug: "makeover", label: "Makeovers" },
] as const;

export const EVENT_TYPES = [
  "Bridal",
  "Engagement",
  "Reception",
  "Sangeet",
  "Cocktail",
  "Mehendi",
  "Haldi",
  "Party",
  "Editorial / Portrait",
  "Other",
] as const;

export const STATUS_LABELS: Record<string, { label: string; tone: string }> = {
  new_lead: { label: "New request", tone: "info" },
  under_review: { label: "Under review", tone: "info" },
  quote_ready: { label: "Quote prepared", tone: "warning" },
  awaiting_advance: { label: "Awaiting advance", tone: "warning" },
  advance_received: { label: "Advance received", tone: "success" },
  confirmed: { label: "Confirmed", tone: "success" },
  reschedule_requested: { label: "Reschedule requested", tone: "warning" },
  rescheduled: { label: "Rescheduled", tone: "info" },
  assigned_artist: { label: "Artist assigned", tone: "info" },
  completed: { label: "Completed", tone: "muted" },
  declined: { label: "Declined", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "danger" },
  archived: { label: "Archived", tone: "muted" },
};

export function statusLabel(status: string) {
  return STATUS_LABELS[status]?.label ?? status;
}

export function todayISO() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}
