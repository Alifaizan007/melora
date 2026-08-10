
-- ============================================================
-- MELORA LUXE — Phase 1 schema
-- ============================================================

-- Enums ------------------------------------------------------
CREATE TYPE public.app_role AS ENUM ('owner', 'admin', 'artist');

CREATE TYPE public.booking_status AS ENUM (
  'new_lead','under_review','quote_ready','awaiting_advance',
  'advance_received','confirmed','reschedule_requested','rescheduled',
  'assigned_artist','completed','declined','cancelled','archived'
);

CREATE TYPE public.location_type AS ENUM ('studio','client_venue');
CREATE TYPE public.contact_method AS ENUM ('whatsapp','phone','email');
CREATE TYPE public.notification_channel AS ENUM ('whatsapp','email');
CREATE TYPE public.notification_state AS ENUM ('queued','sending','sent','delivered','read','failed','skipped');

-- Utility: updated_at trigger --------------------------------
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- ============================================================
-- profiles (mirror auth.users, no FK dependency on auth.users)
-- ============================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE,
  full_name TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles self read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- ============================================================
-- user_roles + has_role (separate table, avoids recursion)
-- ============================================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_roles self read" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('owner','admin'));
$$;

-- Auto profile + owner seed on new auth user -----------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'))
  ON CONFLICT (id) DO NOTHING;

  -- Allowlist: seed owner role only for the studio owner email
  IF lower(NEW.email) = 'luxemelora@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'owner')
    ON CONFLICT (user_id, role) DO NOTHING;
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- services (public catalog, no prices)
-- ============================================================
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  estimated_duration_minutes INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.services TO anon, authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "services public read active" ON public.services FOR SELECT TO anon, authenticated USING (active = true);
CREATE POLICY "services staff manage" ON public.services FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER trg_services_updated BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

INSERT INTO public.services (slug, name, description, display_order) VALUES
  ('bridal',    'Bridal Makeup',   'A signature bridal application designed around your outfit palette, complexion, and the story of your day.', 1),
  ('party',     'Party Makeup',    'Evening and celebration looks with luminous skin and refined finishing.', 2),
  ('hd',        'HD Makeup',       'A camera-ready finish tuned for high-resolution photography and film.', 3),
  ('airbrush',  'Airbrush Makeup', 'Long-wearing airbrush foundation with a weightless, second-skin finish.', 4),
  ('makeover',  'Makeovers',       'A tailored makeover session for engagements, portraits, editorials, and personal moments.', 5);

-- ============================================================
-- clients
-- ============================================================
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  instagram TEXT,
  preferred_contact public.contact_method NOT NULL DEFAULT 'whatsapp',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_clients_phone ON public.clients (phone);
CREATE INDEX idx_clients_email ON public.clients (lower(email));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO authenticated;
GRANT ALL ON public.clients TO service_role;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "clients staff" ON public.clients FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER trg_clients_updated BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- ============================================================
-- booking_requests
-- ============================================================
CREATE SEQUENCE public.booking_ref_seq;

CREATE TABLE public.booking_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_ref TEXT NOT NULL UNIQUE,
  tracking_token TEXT NOT NULL UNIQUE,
  status public.booking_status NOT NULL DEFAULT 'new_lead',
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,

  -- occasion
  event_type TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_start_time TIME,
  ready_by_time TIME,
  party_size INTEGER NOT NULL DEFAULT 1,

  -- location
  location_type public.location_type NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  venue_name TEXT,
  venue_address TEXT,
  is_outstation BOOLEAN NOT NULL DEFAULT false,

  -- customer + intent
  contact_full_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT,
  contact_instagram TEXT,
  preferred_contact public.contact_method NOT NULL DEFAULT 'whatsapp',
  look_notes TEXT,
  outfit_palette TEXT,
  special_requirements TEXT,

  reference_paths TEXT[] NOT NULL DEFAULT '{}',

  -- consent + safety
  consent_privacy BOOLEAN NOT NULL DEFAULT false,
  consent_updates BOOLEAN NOT NULL DEFAULT false,
  submission_ip TEXT,
  user_agent TEXT,
  source TEXT,

  -- lifecycle
  hold_expires_at TIMESTAMPTZ,
  admin_notes TEXT,
  customer_visible_notes TEXT,
  declined_reason TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_booking_status ON public.booking_requests (status);
CREATE INDEX idx_booking_event_date ON public.booking_requests (event_date);
CREATE INDEX idx_booking_created ON public.booking_requests (created_at DESC);
CREATE INDEX idx_booking_client ON public.booking_requests (client_id);
CREATE INDEX idx_booking_contact_phone ON public.booking_requests (contact_phone);
CREATE INDEX idx_booking_contact_email ON public.booking_requests (lower(contact_email));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.booking_requests TO authenticated;
GRANT ALL ON public.booking_requests TO service_role;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bookings staff" ON public.booking_requests FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER trg_bookings_updated BEFORE UPDATE ON public.booking_requests FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Validation trigger: event_date not in the past (mutable, so trigger not CHECK)
CREATE OR REPLACE FUNCTION public.tg_booking_validate()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.event_date < CURRENT_DATE THEN
    RAISE EXCEPTION 'event_date must not be in the past';
  END IF;
  IF NEW.party_size < 1 THEN NEW.party_size := 1; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_bookings_validate BEFORE INSERT OR UPDATE ON public.booking_requests
FOR EACH ROW EXECUTE FUNCTION public.tg_booking_validate();

-- ============================================================
-- booking_services (many-to-many)
-- ============================================================
CREATE TABLE public.booking_services (
  booking_id UUID NOT NULL REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (booking_id, service_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.booking_services TO authenticated;
GRANT ALL ON public.booking_services TO service_role;
ALTER TABLE public.booking_services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "booking_services staff" ON public.booking_services FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============================================================
-- quotes (private)
-- ============================================================
CREATE TABLE public.quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  internal_breakdown TEXT,
  service_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  travel_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  stay_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  adjustments NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) GENERATED ALWAYS AS (service_amount + travel_amount + stay_amount + adjustments) STORED,
  customer_visible_notes TEXT,
  valid_until DATE,
  released_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_quotes_booking ON public.quotes (booking_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quotes TO authenticated;
GRANT ALL ON public.quotes TO service_role;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quotes staff" ON public.quotes FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER trg_quotes_updated BEFORE UPDATE ON public.quotes FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- ============================================================
-- payments (manual ledger)
-- ============================================================
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'advance',
  expected_amount NUMERIC(12,2) NOT NULL DEFAULT 5000,
  received_amount NUMERIC(12,2),
  received_at TIMESTAMPTZ,
  reference TEXT,
  proof_path TEXT,
  notes TEXT,
  recorded_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payments_booking ON public.payments (booking_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "payments staff" ON public.payments FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER trg_payments_updated BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- ============================================================
-- artist_assignments
-- ============================================================
CREATE TABLE public.artist_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  artist_name TEXT NOT NULL DEFAULT 'Manisha Kumari',
  is_primary BOOLEAN NOT NULL DEFAULT true,
  notified_customer_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_assignments_booking ON public.artist_assignments (booking_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.artist_assignments TO authenticated;
GRANT ALL ON public.artist_assignments TO service_role;
ALTER TABLE public.artist_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "assignments staff" ON public.artist_assignments FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============================================================
-- availability_blocks
-- ============================================================
CREATE TABLE public.availability_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  block_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  reason TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_availability_date ON public.availability_blocks (block_date);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.availability_blocks TO authenticated;
GRANT ALL ON public.availability_blocks TO service_role;
ALTER TABLE public.availability_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "availability staff" ON public.availability_blocks FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============================================================
-- booking_status_history (immutable trail)
-- ============================================================
CREATE TABLE public.booking_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  from_status public.booking_status,
  to_status public.booking_status NOT NULL,
  reason TEXT,
  actor_id UUID,
  actor_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_status_history_booking ON public.booking_status_history (booking_id, created_at DESC);
GRANT SELECT, INSERT ON public.booking_status_history TO authenticated;
GRANT ALL ON public.booking_status_history TO service_role;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "status history staff read" ON public.booking_status_history FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "status history staff insert" ON public.booking_status_history FOR INSERT TO authenticated WITH CHECK (public.is_staff(auth.uid()));

-- Auto record status changes ---------------------------------
CREATE OR REPLACE FUNCTION public.tg_booking_status_history()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.booking_status_history (booking_id, from_status, to_status, actor_label)
    VALUES (NEW.id, NULL, NEW.status, 'system:create');
  ELSIF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.booking_status_history (booking_id, from_status, to_status, actor_id, actor_label)
    VALUES (NEW.id, OLD.status, NEW.status, auth.uid(), 'user');
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_booking_status_history
AFTER INSERT OR UPDATE OF status ON public.booking_requests
FOR EACH ROW EXECUTE FUNCTION public.tg_booking_status_history();

-- ============================================================
-- notification_outbox + logs
-- ============================================================
CREATE TABLE public.notification_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  channel public.notification_channel NOT NULL,
  template_key TEXT NOT NULL,
  recipient TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}',
  state public.notification_state NOT NULL DEFAULT 'queued',
  idempotency_key TEXT UNIQUE,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error TEXT,
  provider_message_id TEXT,
  scheduled_for TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_outbox_state ON public.notification_outbox (state, next_attempt_at);
CREATE INDEX idx_outbox_booking ON public.notification_outbox (booking_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_outbox TO authenticated;
GRANT ALL ON public.notification_outbox TO service_role;
ALTER TABLE public.notification_outbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY "outbox staff" ON public.notification_outbox FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER trg_outbox_updated BEFORE UPDATE ON public.notification_outbox FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE TABLE public.notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outbox_id UUID REFERENCES public.notification_outbox(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES public.booking_requests(id) ON DELETE SET NULL,
  channel public.notification_channel NOT NULL,
  event TEXT NOT NULL,
  detail JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notif_logs_booking ON public.notification_logs (booking_id, created_at DESC);
GRANT SELECT, INSERT ON public.notification_logs TO authenticated;
GRANT ALL ON public.notification_logs TO service_role;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notif logs staff" ON public.notification_logs FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============================================================
-- consents (audit for consent checkboxes)
-- ============================================================
CREATE TABLE public.consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.booking_requests(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL,
  value BOOLEAN NOT NULL,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip TEXT
);
CREATE INDEX idx_consents_booking ON public.consents (booking_id);
GRANT SELECT, INSERT ON public.consents TO authenticated;
GRANT ALL ON public.consents TO service_role;
ALTER TABLE public.consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "consents staff" ON public.consents FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============================================================
-- business_settings (singleton)
-- ============================================================
CREATE TABLE public.business_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  brand_name TEXT NOT NULL DEFAULT 'MELORA LUXE',
  public_email TEXT NOT NULL DEFAULT 'luxemelora@gmail.com',
  public_whatsapp TEXT NOT NULL DEFAULT '+918125867716',
  admin_notify_whatsapp TEXT DEFAULT '+918125867716',
  admin_notify_email TEXT NOT NULL DEFAULT 'luxemelora@gmail.com',
  base_city TEXT NOT NULL DEFAULT 'Haridwar',
  advance_amount NUMERIC(12,2) NOT NULL DEFAULT 5000,
  hold_hours INTEGER NOT NULL DEFAULT 24,
  reminder_days_before INTEGER[] NOT NULL DEFAULT ARRAY[7,1],
  policy_booking TEXT,
  policy_privacy TEXT,
  policy_terms TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT single_row CHECK (id = 1)
);
GRANT SELECT ON public.business_settings TO anon, authenticated;
GRANT ALL ON public.business_settings TO service_role;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
-- Public may read only safe brand fields via a view below.
CREATE POLICY "settings staff manage" ON public.business_settings FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
-- Anon does NOT get direct row read (uses view below).
INSERT INTO public.business_settings (id) VALUES (1) ON CONFLICT DO NOTHING;
CREATE TRIGGER trg_settings_updated BEFORE UPDATE ON public.business_settings FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Public safe view of settings -------------------------------
CREATE OR REPLACE VIEW public.public_settings AS
  SELECT brand_name, public_email, public_whatsapp, base_city,
         policy_booking, policy_privacy, policy_terms
  FROM public.business_settings WHERE id = 1;
GRANT SELECT ON public.public_settings TO anon, authenticated;

-- ============================================================
-- audit_logs
-- ============================================================
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID,
  actor_label TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  old_value JSONB,
  new_value JSONB,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_entity ON public.audit_logs (entity_type, entity_id);
GRANT SELECT, INSERT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit staff" ON public.audit_logs FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============================================================
-- ID + token generators
-- ============================================================
CREATE OR REPLACE FUNCTION public.generate_public_ref()
RETURNS TEXT LANGUAGE plpgsql SET search_path = public AS $$
DECLARE n BIGINT; BEGIN
  n := nextval('public.booking_ref_seq');
  RETURN 'ML-' || to_char(now(), 'YYYY') || '-' || lpad(n::text, 5, '0');
END; $$;

-- ============================================================
-- Server-side RPC: create booking request (called from edge fn
-- via service_role; also directly callable in server function).
-- ============================================================
CREATE OR REPLACE FUNCTION public.create_booking_request(_payload JSONB)
RETURNS TABLE(id UUID, public_ref TEXT, tracking_token TEXT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  new_id UUID := gen_random_uuid();
  ref TEXT := public.generate_public_ref();
  token TEXT := encode(gen_random_bytes(24), 'hex');
  client_row UUID;
  svc_slug TEXT;
  svc_id UUID;
BEGIN
  -- upsert client by phone (loosely)
  SELECT c.id INTO client_row FROM public.clients c
    WHERE c.phone = _payload->>'contact_phone' LIMIT 1;
  IF client_row IS NULL THEN
    INSERT INTO public.clients (full_name, phone, email, instagram, preferred_contact)
    VALUES (
      _payload->>'contact_full_name',
      _payload->>'contact_phone',
      NULLIF(_payload->>'contact_email',''),
      NULLIF(_payload->>'contact_instagram',''),
      COALESCE((_payload->>'preferred_contact')::public.contact_method, 'whatsapp')
    ) RETURNING clients.id INTO client_row;
  END IF;

  INSERT INTO public.booking_requests (
    id, public_ref, tracking_token, client_id,
    event_type, event_date, event_start_time, ready_by_time, party_size,
    location_type, city, state, venue_name, venue_address, is_outstation,
    contact_full_name, contact_phone, contact_email, contact_instagram,
    preferred_contact, look_notes, outfit_palette, special_requirements,
    reference_paths, consent_privacy, consent_updates,
    submission_ip, user_agent, source
  ) VALUES (
    new_id, ref, token, client_row,
    _payload->>'event_type',
    (_payload->>'event_date')::date,
    NULLIF(_payload->>'event_start_time','')::time,
    NULLIF(_payload->>'ready_by_time','')::time,
    GREATEST(1, COALESCE((_payload->>'party_size')::int, 1)),
    (_payload->>'location_type')::public.location_type,
    _payload->>'city',
    NULLIF(_payload->>'state',''),
    NULLIF(_payload->>'venue_name',''),
    NULLIF(_payload->>'venue_address',''),
    COALESCE((_payload->>'is_outstation')::boolean, false),
    _payload->>'contact_full_name',
    _payload->>'contact_phone',
    NULLIF(_payload->>'contact_email',''),
    NULLIF(_payload->>'contact_instagram',''),
    COALESCE((_payload->>'preferred_contact')::public.contact_method, 'whatsapp'),
    NULLIF(_payload->>'look_notes',''),
    NULLIF(_payload->>'outfit_palette',''),
    NULLIF(_payload->>'special_requirements',''),
    COALESCE(ARRAY(SELECT jsonb_array_elements_text(_payload->'reference_paths')), '{}'),
    COALESCE((_payload->>'consent_privacy')::boolean, false),
    COALESCE((_payload->>'consent_updates')::boolean, false),
    NULLIF(_payload->>'submission_ip',''),
    NULLIF(_payload->>'user_agent',''),
    COALESCE(_payload->>'source','web')
  );

  -- link services by slug
  FOR svc_slug IN SELECT jsonb_array_elements_text(_payload->'service_slugs') LOOP
    SELECT s.id INTO svc_id FROM public.services s WHERE s.slug = svc_slug AND s.active LIMIT 1;
    IF svc_id IS NOT NULL THEN
      INSERT INTO public.booking_services (booking_id, service_id) VALUES (new_id, svc_id)
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;

  -- consent audit
  INSERT INTO public.consents (booking_id, consent_type, value, ip)
  VALUES
    (new_id, 'privacy', COALESCE((_payload->>'consent_privacy')::boolean, false), NULLIF(_payload->>'submission_ip','')),
    (new_id, 'updates', COALESCE((_payload->>'consent_updates')::boolean, false), NULLIF(_payload->>'submission_ip',''));

  RETURN QUERY SELECT new_id, ref, token;
END; $$;

REVOKE ALL ON FUNCTION public.create_booking_request(JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_booking_request(JSONB) TO service_role;

-- Public tracking RPC ----------------------------------------
CREATE OR REPLACE FUNCTION public.get_booking_by_token(_token TEXT)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE result JSONB; BEGIN
  SELECT jsonb_build_object(
    'public_ref', b.public_ref,
    'status', b.status,
    'event_type', b.event_type,
    'event_date', b.event_date,
    'city', b.city,
    'location_type', b.location_type,
    'party_size', b.party_size,
    'contact_full_name', b.contact_full_name,
    'created_at', b.created_at,
    'customer_visible_notes', b.customer_visible_notes,
    'quote', (
      SELECT jsonb_build_object(
        'total_amount', q.total_amount,
        'service_amount', q.service_amount,
        'travel_amount', q.travel_amount,
        'stay_amount', q.stay_amount,
        'adjustments', q.adjustments,
        'valid_until', q.valid_until,
        'customer_visible_notes', q.customer_visible_notes
      ) FROM public.quotes q
      WHERE q.booking_id = b.id AND q.released_at IS NOT NULL
      ORDER BY q.released_at DESC LIMIT 1
    ),
    'advance_expected', (
      SELECT p.expected_amount FROM public.payments p
      WHERE p.booking_id = b.id AND p.kind = 'advance' LIMIT 1
    ),
    'advance_received', (
      SELECT p.received_amount FROM public.payments p
      WHERE p.booking_id = b.id AND p.kind = 'advance' LIMIT 1
    ),
    'services', (
      SELECT jsonb_agg(s.name ORDER BY s.display_order)
      FROM public.booking_services bs
      JOIN public.services s ON s.id = bs.service_id
      WHERE bs.booking_id = b.id
    )
  ) INTO result
  FROM public.booking_requests b
  WHERE b.tracking_token = _token;
  RETURN result;
END; $$;

REVOKE ALL ON FUNCTION public.get_booking_by_token(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_booking_by_token(TEXT) TO anon, authenticated, service_role;
