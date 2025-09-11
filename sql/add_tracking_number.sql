-- Add tracking number to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(50) UNIQUE;

-- Add function to generate tracking numbers
CREATE OR REPLACE FUNCTION generate_tracking_number()
RETURNS VARCHAR(50) AS $$
BEGIN
  RETURN 'TRK' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- Update existing orders to have tracking numbers
UPDATE orders 
SET tracking_number = generate_tracking_number() 
WHERE tracking_number IS NULL;
