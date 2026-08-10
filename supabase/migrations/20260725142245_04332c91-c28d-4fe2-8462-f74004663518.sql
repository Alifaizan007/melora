
-- Drop the leftover public.is_staff (already replaced by private.is_staff)
DROP FUNCTION IF EXISTS public.is_staff(uuid);

-- Remove the always-true INSERT policy on booking_requests.
-- Public booking submissions are performed through the server function
-- (submitBookingRequest) using the service role, which bypasses RLS.
DROP POLICY IF EXISTS public_can_create_booking_requests ON public.booking_requests;
