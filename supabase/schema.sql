-- CozyFresh Booking System Database Schema
-- This schema defines the bookings table and related indexes for the self-hosted booking system

-- Enable UUID extension for generating unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  -- Primary Key
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Booking Details
  booking_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'completed', 'cancelled')),
  cancellation_token TEXT UNIQUE NOT NULL,
  
  -- Service Details
  service_type TEXT NOT NULL,
  square_footage INTEGER NOT NULL,
  bedrooms INTEGER NOT NULL,
  bathrooms INTEGER NOT NULL,
  kitchens INTEGER NOT NULL,
  windows INTEGER NOT NULL DEFAULT 0,
  pet_hair_level TEXT NOT NULL,
  
  -- Add-Ons (Boolean flags)
  has_basement BOOLEAN DEFAULT FALSE,
  has_ceiling_fans BOOLEAN DEFAULT FALSE,
  has_laundry_room BOOLEAN DEFAULT FALSE,
  
  -- Add-Ons (Counts)
  staircases INTEGER DEFAULT 0,
  blinds_windows INTEGER DEFAULT 0,
  bedsheet_changes INTEGER DEFAULT 0,
  
  -- Deep Cleaning Options
  clean_fridge BOOLEAN DEFAULT FALSE,
  clean_oven BOOLEAN DEFAULT FALSE,
  
  -- Furniture Cleaning (stored as JSONB for flexibility)
  furniture_cleaning JSONB DEFAULT '{"oneSeater":0,"twoSeater":0,"threeSeater":0,"chair":0}'::jsonb,
  
  -- Contact Information
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  parking_instructions TEXT,
  access_details TEXT,
  additional_notes TEXT,
  
  -- Pricing Information
  estimated_subtotal DECIMAL(10,2) NOT NULL,
  billable_hours DECIMAL(4,2) NOT NULL,
  
  -- Square Integration
  square_customer_id TEXT,
  square_invoice_id TEXT,
  square_invoice_number TEXT,
  
  -- Metadata & Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  reminder_sent_at TIMESTAMPTZ
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_cancellation_token ON bookings(cancellation_token);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings(created_at DESC);

-- Create composite index for availability queries (date + status)
CREATE INDEX IF NOT EXISTS idx_bookings_date_status ON bookings(booking_date, status);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Create policy for service role (full access for API)
-- Note: This allows the application to perform all operations
CREATE POLICY "Service role has full access to bookings"
  ON bookings
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create policy for authenticated users (admin dashboard)
-- This will be used when we add admin authentication
CREATE POLICY "Authenticated users have full access to bookings"
  ON bookings
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Comments for documentation
COMMENT ON TABLE bookings IS 'Stores all cleaning service bookings with customer details, service specifications, and status tracking';
COMMENT ON COLUMN bookings.booking_date IS 'Date of the cleaning service (date-only, no time)';
COMMENT ON COLUMN bookings.status IS 'Current status: active (upcoming), completed, or cancelled';
COMMENT ON COLUMN bookings.cancellation_token IS 'Unique token for customer self-service cancellation';
COMMENT ON COLUMN bookings.furniture_cleaning IS 'JSONB object storing counts for each furniture type: oneSeater, twoSeater, threeSeater, chair';
COMMENT ON COLUMN bookings.estimated_subtotal IS 'Calculated price before GST';
COMMENT ON COLUMN bookings.reminder_sent_at IS 'Timestamp when 24h reminder email was sent';

CREATE TABLE IF NOT EXISTS keepalive (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE keepalive ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role has full access to keepalive"
  ON keepalive FOR ALL USING (true) WITH CHECK (true);

-- Whole days blocked for website booking (e.g. phone / Instagram jobs not in bookings)
CREATE TABLE IF NOT EXISTS manual_day_blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_date DATE NOT NULL UNIQUE,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_manual_day_blocks_booking_date ON manual_day_blocks(booking_date);

ALTER TABLE manual_day_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role has full access to manual_day_blocks"
  ON manual_day_blocks
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users have full access to manual_day_blocks"
  ON manual_day_blocks
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

COMMENT ON TABLE manual_day_blocks IS 'Dates closed for new online bookings; presence of a row blocks the entire day on the website';
