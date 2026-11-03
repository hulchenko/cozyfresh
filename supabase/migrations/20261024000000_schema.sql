-- CozyFresh database schema: the complete current state.
--
-- Customer data is private. Row-level security is on for every table with no
-- policies, so only the service role (which bypasses it) can read or write.
-- Booking rules live here, not only in app code, so they hold for every writer
-- and under concurrent requests. Custom error codes the app maps to messages:
--   CF001 date is booked          CF002 date is a busy day
--   CF003 date has active bookings (cannot become a busy day)
--   CF004 illegal status change

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- Booking
  booking_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'completed', 'cancelled')),
  cancellation_token TEXT UNIQUE NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'one-time' CHECK (frequency IN ('one-time', 'weekly', 'biweekly', 'monthly')),
  start_hour INTEGER NOT NULL DEFAULT 9 CHECK (start_hour BETWEEN 9 AND 11),

  -- Service details
  service_type TEXT NOT NULL,
  square_footage INTEGER NOT NULL,
  bedrooms INTEGER NOT NULL,
  bathrooms INTEGER NOT NULL,
  main_floor TEXT[] NOT NULL DEFAULT '{}' CHECK (main_floor <@ ARRAY['kitchen', 'living-room', 'dining-room', 'pantry', 'entrance-hallways']),
  windows INTEGER NOT NULL DEFAULT 0,
  pet_hair_level TEXT NOT NULL,

  -- Add-ons
  has_basement BOOLEAN DEFAULT FALSE,
  has_laundry_room BOOLEAN DEFAULT FALSE,
  staircases INTEGER DEFAULT 0,
  blinds_windows INTEGER DEFAULT 0,
  bedsheet_changes INTEGER DEFAULT 0,
  fridge TEXT NOT NULL DEFAULT 'none' CHECK (fridge IN ('none', 'emptied', 'full')),
  clean_oven BOOLEAN DEFAULT FALSE,
  -- A task the form does not list: what it is, and its work minutes.
  custom_service_description TEXT NOT NULL DEFAULT '' CHECK (char_length(custom_service_description) <= 200),
  custom_service_minutes INTEGER NOT NULL DEFAULT 0 CHECK (custom_service_minutes BETWEEN 0 AND 480 AND custom_service_minutes % 15 = 0),
  CONSTRAINT bookings_custom_service_complete CHECK ((custom_service_minutes = 0) = (custom_service_description = '')),
  furniture_cleaning JSONB DEFAULT '{"oneSeater":0,"twoSeater":0,"threeSeater":0,"chair":0}'::jsonb,

  -- Contact
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  city TEXT CHECK (city IN ('calgary', 'airdrie', 'cochrane', 'chestermere', 'okotoks', 'strathmore')),
  parking_instructions TEXT,
  access_details TEXT,
  additional_notes TEXT,

  -- Estimate, in whole cents, fixed when the booking is made
  estimated_subtotal_cents INTEGER NOT NULL CHECK (estimated_subtotal_cents >= 0),
  travel_fee_cents INTEGER NOT NULL CHECK (travel_fee_cents >= 0),
  gst_cents INTEGER NOT NULL CHECK (gst_cents >= 0),
  estimated_total_cents INTEGER NOT NULL CHECK (estimated_total_cents >= 0),
  billable_hours DECIMAL(4,2) NOT NULL,

  -- Emails and cancellation
  confirmation_sent_at TIMESTAMPTZ,
  admin_notified_at TIMESTAMPTZ,
  reminder_sent_at TIMESTAMPTZ,
  late_cancellation BOOLEAN NOT NULL DEFAULT FALSE,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_cancellation_token ON bookings(cancellation_token);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_date_status ON bookings(booking_date, status);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE bookings IS 'Stores all cleaning service bookings with customer details, service specifications, and status tracking';
COMMENT ON COLUMN bookings.booking_date IS 'Date of the cleaning service (date-only, no time)';
COMMENT ON COLUMN bookings.status IS 'Current status: active (upcoming), completed, or cancelled';
COMMENT ON COLUMN bookings.cancellation_token IS 'Unique token for customer self-service cancellation';
COMMENT ON COLUMN bookings.furniture_cleaning IS 'JSONB object storing counts for each furniture type: oneSeater, twoSeater, threeSeater, chair';
COMMENT ON COLUMN bookings.reminder_sent_at IS 'Timestamp when 24h reminder email was sent';

-- Busy days: whole dates closed to online bookings (phone / Instagram jobs).
CREATE TABLE IF NOT EXISTS manual_day_blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_date DATE NOT NULL UNIQUE,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_manual_day_blocks_booking_date ON manual_day_blocks(booking_date);

ALTER TABLE manual_day_blocks ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE manual_day_blocks IS 'Dates closed for new online bookings; presence of a row blocks the entire day on the website';

CREATE TABLE IF NOT EXISTS keepalive (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE keepalive ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Booking rules
-- ---------------------------------------------------------------------------

-- Completed and cancelled bookings never change status again.
CREATE OR REPLACE FUNCTION enforce_booking_status_transition()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IN ('completed', 'cancelled') AND NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'A % booking cannot become %', OLD.status, NEW.status
      USING ERRCODE = 'CF004';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER bookings_status_transition
  BEFORE UPDATE OF status ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION enforce_booking_status_transition();

-- Capacity (1 active booking per date) and busy days. A per-date advisory lock
-- serialises every writer of that date, so concurrent requests cannot both pass.
CREATE OR REPLACE FUNCTION enforce_booking_capacity()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status <> 'active' THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'active' AND OLD.booking_date = NEW.booking_date THEN
    RETURN NEW;
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('booking-day:' || NEW.booking_date::text));

  IF EXISTS (SELECT 1 FROM manual_day_blocks WHERE booking_date = NEW.booking_date) THEN
    RAISE EXCEPTION 'That date is closed for online bookings'
      USING ERRCODE = 'CF002';
  END IF;

  IF EXISTS (
    SELECT 1 FROM bookings
    WHERE booking_date = NEW.booking_date AND status = 'active' AND id <> NEW.id
  ) THEN
    RAISE EXCEPTION 'That date is fully booked'
      USING ERRCODE = 'CF001';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER bookings_capacity
  BEFORE INSERT OR UPDATE OF status, booking_date ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION enforce_booking_capacity();

CREATE OR REPLACE FUNCTION enforce_busy_day_rules()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('booking-day:' || NEW.booking_date::text));

  IF EXISTS (
    SELECT 1 FROM bookings
    WHERE booking_date = NEW.booking_date AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'That date already has active bookings'
      USING ERRCODE = 'CF003';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER manual_day_blocks_rules
  BEFORE INSERT OR UPDATE OF booking_date ON manual_day_blocks
  FOR EACH ROW
  EXECUTE FUNCTION enforce_busy_day_rules();

-- ---------------------------------------------------------------------------
-- Rate limits (admin login lockout, contact form). Windows are measured by the
-- database clock, not the app's.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rate_limit_hits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bucket TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_hits_bucket_created_at
  ON rate_limit_hits (bucket, created_at DESC);

ALTER TABLE rate_limit_hits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION rate_limit_count(p_bucket TEXT, p_window_seconds INTEGER)
RETURNS INTEGER AS $$
  SELECT count(*)::integer
  FROM rate_limit_hits
  WHERE bucket = p_bucket
    AND created_at > NOW() - make_interval(secs => p_window_seconds);
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION rate_limit_hit(p_bucket TEXT)
RETURNS VOID AS $$
BEGIN
  INSERT INTO rate_limit_hits (bucket) VALUES (p_bucket);
  DELETE FROM rate_limit_hits WHERE created_at < NOW() - INTERVAL '1 day';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION rate_limit_clear(p_bucket TEXT)
RETURNS VOID AS $$
  DELETE FROM rate_limit_hits WHERE bucket = p_bucket;
$$ LANGUAGE sql;

REVOKE EXECUTE ON FUNCTION rate_limit_count(TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION rate_limit_hit(TEXT) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION rate_limit_clear(TEXT) FROM PUBLIC, anon, authenticated;
