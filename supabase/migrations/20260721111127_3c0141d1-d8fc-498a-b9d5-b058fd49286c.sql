
CREATE POLICY "booking refs staff read"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'booking-references' AND public.is_staff(auth.uid()));

CREATE POLICY "booking refs staff write"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'booking-references' AND public.is_staff(auth.uid()));

CREATE POLICY "booking refs staff update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'booking-references' AND public.is_staff(auth.uid()));

CREATE POLICY "booking refs staff delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'booking-references' AND public.is_staff(auth.uid()));
