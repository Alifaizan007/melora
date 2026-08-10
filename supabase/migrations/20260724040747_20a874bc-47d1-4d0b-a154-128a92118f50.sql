-- Move SECURITY DEFINER role-check helpers out of the Data-API-exposed
-- public schema into a private schema so they are no longer callable
-- via PostgREST by signed-in users. RLS policies referencing these
-- functions track them by OID and continue to work after the move.

CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- Move the functions. Policy references follow the OID automatically.
ALTER FUNCTION public.has_role(uuid, public.app_role) SET SCHEMA private;
ALTER FUNCTION public.is_staff(uuid) SET SCHEMA private;

-- Tighten execute privileges: authenticated still needs EXECUTE so RLS
-- policies that call these functions succeed; anon and public are locked
-- out; service_role retained for admin/server-side use.
REVOKE ALL ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_staff(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_staff(uuid) TO authenticated, service_role;