const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkProductsSchema() {
  try {
    // Get a sample product to see the schema
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .limit(1);
    
    if (error) {
      throw error;
    }
    
    if (products.length > 0) {
      console.log('Current product schema:');
      console.log(Object.keys(products[0]));
      console.log('\nSample product:');
      console.log(products[0]);
    } else {
      console.log('No products found');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkProductsSchema();
