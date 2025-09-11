require('dotenv').config();
const { supabase } = require('./config/supabase');

async function addTrackingNumber() {
  try {
    // Add tracking number column
    const { error: alterError } = await supabase.rpc('exec_sql', {
      sql_query: `
        ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(50) UNIQUE;
        
        CREATE OR REPLACE FUNCTION generate_tracking_number()
        RETURNS VARCHAR(50) AS $$
        BEGIN
          RETURN 'TRK' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
        END;
        $$ LANGUAGE plpgsql;
      `
    });

    if (alterError) {
      console.error('Error adding tracking number column:', alterError);
      return;
    }

    console.log('✅ Tracking number column and function added successfully');

    // Update existing orders to have tracking numbers
    const { error: updateError } = await supabase.rpc('exec_sql', {
      sql_query: `UPDATE orders SET tracking_number = generate_tracking_number() WHERE tracking_number IS NULL;`
    });

    if (updateError) {
      console.error('Error updating existing orders:', updateError);
      return;
    }

    console.log('✅ Existing orders updated with tracking numbers');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

addTrackingNumber();
