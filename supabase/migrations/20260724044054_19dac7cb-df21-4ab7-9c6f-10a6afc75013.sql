CREATE TABLE public.booking_reschedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  previous_event_date date NOT NULL,
  previous_event_start_time time,
  new_event_date date NOT NULL,
  new_event_start_time time,
  reason text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.booking_reschedules TO authenticated;
GRANT ALL ON public.booking_reschedules TO service_role;

ALTER TABLE public.booking_reschedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read reschedules"
  ON public.booking_reschedules FOR SELECT TO authenticated
  USING (private.is_staff(auth.uid()));

CREATE POLICY "Staff can insert reschedules"
  ON public.booking_reschedules FOR INSERT TO authenticated
  WITH CHECK (private.is_staff(auth.uid()));

CREATE INDEX booking_reschedules_booking_created_idx
  ON public.booking_reschedules (booking_id, created_at DESC);