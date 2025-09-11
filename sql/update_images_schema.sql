-- Add image_url column and remove images array
ALTER TABLE products 
ADD COLUMN image_url TEXT;

-- Drop the images array column
ALTER TABLE products 
DROP COLUMN images;
