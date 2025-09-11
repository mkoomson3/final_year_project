const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function seedProducts() {
  try {
    console.log('Starting product seeding...');
    
    // Use existing seller ID
    const sellerId = '17adfe6f-d556-40a2-baf9-ba71a5ea3343';
    
    // Read the products file
    const productsPath = path.join(__dirname, 'public/data/Products_fixed.json');
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
    
    console.log(`Found ${products.length} products to seed`);
    
    // Clear existing products first
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .not('id', 'is', null);
    
    if (deleteError) {
      console.warn('Error clearing products (might be empty):', deleteError.message);
    } else {
      console.log('Cleared existing products');
    }
    
    // Insert products in batches
    const batchSize = 10;
    for (let i = 0; i < products.length; i += batchSize) {
      const batch = products.slice(i, i + batchSize);
      
      const productsToInsert = batch.map(product => ({
        id: product.id,
        name: product.name,
        price: product.price, // Keep as decimal for now
        category: product.category === 'men' ? 'mens' : product.category === 'women' ? 'womens' : 'kids',
        images: [product.image], // Array of images
        description: product.description,
        stock: 100, // Default stock
        is_active: true,
        dress_type: ['casual'], // Default dress type
        size: ['S', 'M', 'L', 'XL'], // Default sizes
        color: ['black', 'white'], // Default colors
        seller_id: sellerId
      }));
      
      const { data, error } = await supabase
        .from('products')
        .insert(productsToInsert);
      
      if (error) {
        console.error(`Error inserting batch ${i + 1}:`, error);
        throw error;
      }
      
      console.log(`Inserted batch ${Math.floor(i / batchSize) + 1} (${batch.length} products)`);
    }
    
    console.log('✅ Product seeding completed successfully!');
    
    // Verify the products were inserted
    const { data: verifyData, error: verifyError } = await supabase
      .from('products')
      .select('id, name, price, category')
      .limit(5);
    
    if (verifyError) {
      console.error('Error verifying products:', verifyError);
    } else {
      console.log('Sample products in database:', verifyData);
    }
    
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    process.exit(1);
  }
}

// Run the seeding
seedProducts();
