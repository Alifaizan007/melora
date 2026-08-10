-- Revoke broad EXECUTE and re-grant only where required.

-- Trigger + internal helpers: no direct API callers
REVOKE ALL ON FUNCTION public.generate_public_ref() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.tg_booking_status_history() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.tg_set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.tg_booking_validate() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_public_ref() TO service_role;
GRANT EXECUTE ON FUNCTION public.tg_booking_status_history() TO service_role;
GRANT EXECUTE ON FUNCTION public.tg_set_updated_at() TO service_role;
GRANT EXECUTE ON FUNCTION public.tg_booking_validate() TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

-- Booking RPCs are invoked server-side via service role only
REVOKE ALL ON FUNCTION public.get_booking_by_token(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_booking_request(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_booking_by_token(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.create_booking_request(jsonb) TO service_role;

-- Role check helpers: signed-in users only (used by RLS policies and admin server fns)
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_staff(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated, service_role;