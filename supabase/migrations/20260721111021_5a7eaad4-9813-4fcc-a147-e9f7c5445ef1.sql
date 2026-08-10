
-- Make the view use security_invoker so RLS applies as the caller
DROP VIEW IF EXISTS public.public_settings;
CREATE VIEW public.public_settings
WITH (security_invoker = true) AS
  SELECT brand_name, public_email, public_whatsapp, base_city,
         policy_booking, policy_privacy, policy_terms
  FROM public.business_settings WHERE id = 1;
GRANT SELECT ON public.public_settings TO anon, authenticated;

-- Allow anon read of the singleton row via the invoker view
CREATE POLICY "settings public read" ON public.business_settings
  FOR SELECT TO anon, authenticated USING (id = 1);

-- Revoke public/authenticated execute on SECURITY DEFINER helpers/triggers
REVOKE ALL ON FUNCTION public.tg_set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.tg_booking_validate() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.tg_booking_status_history() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.generate_public_ref() FROM PUBLIC, anon, authenticated;

-- has_role / is_staff are used in RLS; only authenticated need execute
REVOKE ALL ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.is_staff(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_staff(UUID) TO authenticated, service_role;

-- create_booking_request stays service_role-only (already revoked)
REVOKE ALL ON FUNCTION public.create_booking_request(JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_booking_request(JSONB) TO service_role;

-- get_booking_by_token needs to remain callable by anon (tracking link),
-- but only exposes the safe projection defined inside the function.
REVOKE ALL ON FUNCTION public.get_booking_by_token(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_booking_by_token(TEXT) TO anon, authenticated, service_role;
