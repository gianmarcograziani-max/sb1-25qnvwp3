/*
  # Add Price Calculation Fields to Bookings

  ## Overview
  Adds fields needed for price calculation and booking status management.

  ## Changes
  1. Add `distance_km` column for storing calculated distance
  2. Add `duration_hours` column for storing calculated duration
  3. Add `price` column for storing calculated price
  4. Add `status` column for booking status management
  5. Add `updated_at` column for tracking updates

  ## Fields Added
  - `distance_km` (numeric) - Total distance in kilometers
  - `duration_hours` (numeric) - Total duration in hours
  - `price` (numeric) - Calculated price for the trip
  - `status` (text) - Booking status (pending, confirmed, cancelled)
  - `updated_at` (timestamptz) - Timestamp of last update
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'distance_km'
  ) THEN
    ALTER TABLE bookings ADD COLUMN distance_km numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'duration_hours'
  ) THEN
    ALTER TABLE bookings ADD COLUMN duration_hours numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'price'
  ) THEN
    ALTER TABLE bookings ADD COLUMN price numeric;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'status'
  ) THEN
    ALTER TABLE bookings ADD COLUMN status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE bookings ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;