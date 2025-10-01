/*
  # Create buses table for fleet management

  1. New Tables
    - `buses`
      - `id` (uuid, primary key) - Unique identifier for each bus
      - `name` (text) - Bus name/identifier (e.g., "Bus A", "Luxury Coach 1")
      - `license_plate` (text, unique) - Vehicle license plate number
      - `capacity` (integer) - Number of passenger seats
      - `type` (text) - Bus type (standard, luxury, minibus, etc.)
      - `amenities` (jsonb) - Array of amenities (wifi, ac, restroom, etc.)
      - `year` (integer) - Manufacturing year
      - `status` (text) - Current status (available, maintenance, in_use)
      - `daily_rate` (numeric) - Base daily rental rate
      - `hourly_rate` (numeric) - Base hourly rental rate
      - `per_km_rate` (numeric) - Rate per kilometer
      - `image_url` (text) - URL to bus image
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record update timestamp

  2. Security
    - Enable RLS on `buses` table
    - Add policy for public read access (customers can view available buses)
    - Add policy for authenticated insert/update/delete (admin functions)
*/

CREATE TABLE IF NOT EXISTS buses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  license_plate text UNIQUE NOT NULL,
  capacity integer NOT NULL CHECK (capacity > 0),
  type text NOT NULL CHECK (type IN ('standard', 'luxury', 'minibus', 'coach')),
  amenities jsonb DEFAULT '[]'::jsonb,
  year integer NOT NULL CHECK (year >= 1990 AND year <= 2030),
  status text DEFAULT 'available' CHECK (status IN ('available', 'maintenance', 'in_use', 'retired')),
  daily_rate numeric(10, 2) NOT NULL CHECK (daily_rate >= 0),
  hourly_rate numeric(10, 2) NOT NULL CHECK (hourly_rate >= 0),
  per_km_rate numeric(10, 2) NOT NULL CHECK (per_km_rate >= 0),
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE buses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available buses"
  ON buses FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert buses"
  ON buses FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update buses"
  ON buses FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete buses"
  ON buses FOR DELETE
  TO authenticated
  USING (true);

-- Add bus_id to bookings table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'bus_id'
  ) THEN
    ALTER TABLE bookings ADD COLUMN bus_id uuid REFERENCES buses(id);
  END IF;
END $$;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_buses_status ON buses(status);
CREATE INDEX IF NOT EXISTS idx_bookings_bus_id ON bookings(bus_id);
