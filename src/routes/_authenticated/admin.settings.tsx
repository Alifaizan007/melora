import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getBusinessSettings, updateBusinessSettings } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Studio · Melora Luxe" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const get = useServerFn(getBusinessSettings);
  const upd = useServerFn(updateBusinessSettings);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-settings"], queryFn: () => get() });

  const [form, setForm] = useState<any>({});
  useEffect(() => {
    if (q.data) setForm(q.data);
  }, [q.data]);

  const m = useMutation({
    mutationFn: () => upd({ data: {
      brand_name: form.brand_name,
      public_email: form.public_email,
      public_whatsapp: form.public_whatsapp,
      admin_notify_whatsapp: form.admin_notify_whatsapp || undefined,
      admin_notify_email: form.admin_notify_email || undefined,
      base_city: form.base_city,
      advance_amount: form.advance_amount != null ? Number(form.advance_amount) : undefined,
      hold_hours: form.hold_hours != null ? Number(form.hold_hours) : undefined,
      reminder_days_before: form.reminder_days_before != null ? Number(form.reminder_days_before) : undefined,
      policy_booking: form.policy_booking,
      policy_privacy: form.policy_privacy,
      policy_terms: form.policy_terms,
    } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-settings"] }),
  });

  const set = (k: string) => (v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  return (
    <div className="px-4 md:px-8 py-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <p className="text-[0.6rem] tracking-[0.4em] uppercase text-champagne/80">Studio</p>
        <h1 className="font-serif text-3xl md:text-4xl mt-1">Settings</h1>
      </div>

      {q.isLoading && <p className="text-ivory/60">Loading…</p>}
      {q.data && (
        <div className="space-y-6">
          <Section title="Brand">
            <TextField label="Brand name" value={form.brand_name ?? ""} onChange={set("brand_name")} />
            <TextField label="Public email" value={form.public_email ?? ""} onChange={set("public_email")} />
            <TextField label="Public WhatsApp (+91…)" value={form.public_whatsapp ?? ""} onChange={set("public_whatsapp")} />
            <TextField label="Base city" value={form.base_city ?? ""} onChange={set("base_city")} />
          </Section>

          <Section title="Notifications">
            <TextField label="Admin notify email" value={form.admin_notify_email ?? ""} onChange={set("admin_notify_email")} />
            <TextField label="Admin notify WhatsApp" value={form.admin_notify_whatsapp ?? ""} onChange={set("admin_notify_whatsapp")} />
            <p className="text-xs text-ivory/50 md:col-span-2">
              Provider secrets (WhatsApp Cloud API, email provider) are configured separately as project secrets. Until they're set, outbox messages stay <span className="text-amber-300">queued</span>.
            </p>
          </Section>

          <Section title="Booking rules">
            <TextField label="Advance amount (₹)" value={form.advance_amount ?? 0} onChange={set("advance_amount")} type="number" />
            <TextField label="Hold hours" value={form.hold_hours ?? 0} onChange={set("hold_hours")} type="number" />
            <TextField label="Reminder days before" value={form.reminder_days_before ?? 0} onChange={set("reminder_days_before")} type="number" />
          </Section>

          <Section title="Policies (markdown)">
            <TextArea label="Booking policy" value={form.policy_booking ?? ""} onChange={set("policy_booking")} rows={5} />
            <TextArea label="Privacy policy" value={form.policy_privacy ?? ""} onChange={set("policy_privacy")} rows={5} />
            <TextArea label="Terms" value={form.policy_terms ?? ""} onChange={set("policy_terms")} rows={5} />
          </Section>

          <div className="flex items-center gap-3">
            <button onClick={() => m.mutate()} disabled={m.isPending}
              className="rounded-full bg-champagne text-obsidian px-6 py-2 text-xs tracking-[0.3em] uppercase disabled:opacity-50">
              {m.isPending ? "Saving…" : "Save settings"}
            </button>
            {m.isError && <span className="text-xs text-red-300">{(m.error as Error).message}</span>}
            {m.isSuccess && <span className="text-xs text-emerald-300">Saved</span>}
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-ivory/12 bg-obsidian/60 p-5">
      <h2 className="text-[0.65rem] tracking-[0.3em] uppercase text-ivory/60 mb-4">{title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
    </section>
  );
}

function TextField({ label, value, onChange, type = "text" }: { label: string; value: any; onChange: (v: any) => void; type?: string }) {
  return (
    <label className="block">
      <span className="text-[0.55rem] tracking-[0.3em] uppercase text-ivory/50">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(type === "number" ? Number(e.target.value) : e.target.value)}
        className="mt-1 w-full rounded-lg bg-obsidian border border-ivory/15 px-3 py-2 text-sm" />
    </label>
  );
}

function TextArea({ label, value, onChange, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="block md:col-span-2">
      <span className="text-[0.55rem] tracking-[0.3em] uppercase text-ivory/50">{label}</span>
      <textarea value={value} rows={rows} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg bg-obsidian border border-ivory/15 px-3 py-2 text-sm font-mono" />
    </label>
  );
}
