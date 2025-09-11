const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function uploadImagesAndUpdateProducts() {
  try {
    console.log('🚀 Starting image upload and database update...');
    
    // Get all products to update
    const { data: products, error: fetchError } = await supabase
      .from('products')
      .select('id, name, category, image_url');
    
    if (fetchError) {
      throw new Error(`Error fetching products: ${fetchError.message}`);
    }
    
    console.log(`📦 Found ${products.length} products to update`);
    
    // Create images directory mapping
    const imagesDir = path.join(__dirname, 'public/images');
    const imageFiles = fs.readdirSync(imagesDir)
      .filter(file => /\.(jpg|jpeg|png|webp|avif)$/i.test(file));
    
    console.log(`🖼️  Found ${imageFiles.length} image files`);
    
    // Create a mapping strategy based on category and index
    const menImages = imageFiles.filter(f => f.includes('men') || f.includes('male'));
    const womenImages = imageFiles.filter(f => f.includes('women') || f.includes('female'));
    const generalImages = imageFiles.filter(f => 
      !f.includes('men') && !f.includes('women') && 
      !f.includes('male') && !f.includes('female') &&
      !f.includes('badge') && !f.includes('hero') && !f.includes('placeholder')
    );
    
    console.log(`� Men's images: ${menImages.length}`);
    console.log(`👩 Women's images: ${womenImages.length}`);
    console.log(`🎯 General images: ${generalImages.length}`);
    
    // Process each product
    let menIndex = 0;
    let womenIndex = 0;
    let generalIndex = 0;
    
    for (const product of products) {
      try {
        console.log(`\n🔄 Processing product: ${product.name}`);
        
        if (product.image_url) {
          console.log(`⏭️  Already has image URL: ${product.image_url}`);
          continue;
        }
        
        // Select image based on category
        let selectedImage;
        if (product.category === 'mens' && menImages.length > 0) {
          selectedImage = menImages[menIndex % menImages.length];
          menIndex++;
        } else if (product.category === 'womens' && womenImages.length > 0) {
          selectedImage = womenImages[womenIndex % womenImages.length];
          womenIndex++;
        } else if (generalImages.length > 0) {
          selectedImage = generalImages[generalIndex % generalImages.length];
          generalIndex++;
        } else {
          console.log(`⚠️  No suitable image found for ${product.name}`);
          continue;
        }
        
        const imagePath = path.join(imagesDir, selectedImage);
        
        // Read the image file
        const imageBuffer = fs.readFileSync(imagePath);
        const fileExt = path.extname(selectedImage);
        const fileName = `${product.id}${fileExt}`;
        
        console.log(`📤 Uploading ${selectedImage} as ${fileName}...`);
        
        // Upload to Supabase storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('products')
          .upload(fileName, imageBuffer, {
            contentType: `image/${fileExt.slice(1)}`,
            upsert: true
          });
        
        if (uploadError) {
          console.error(`❌ Upload failed for ${fileName}:`, uploadError.message);
          continue;
        }
        
        // Get the public URL
        const { data: urlData } = supabase.storage
          .from('products')
          .getPublicUrl(fileName);
        
        const imageUrl = urlData.publicUrl;
        console.log(`✅ Uploaded: ${imageUrl}`);
        
        // Update product in database
        const { error: updateError } = await supabase
          .from('products')
          .update({ image_url: imageUrl })
          .eq('id', product.id);
        
        if (updateError) {
          console.error(`❌ Database update failed for ${product.name}:`, updateError.message);
        } else {
          console.log(`✅ Updated database for ${product.name}`);
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
        
      } catch (error) {
        console.error(`❌ Error processing ${product.name}:`, error.message);
      }
    }
    
    console.log('\n🎉 Image upload and database update completed!');
    
    // Verify the results
    const { data: updatedProducts, error: verifyError } = await supabase
      .from('products')
      .select('id, name, image_url')
      .limit(10);
    
    if (verifyError) {
      console.error('Error verifying results:', verifyError.message);
    } else {
      console.log('\n📊 Sample updated products:');
      updatedProducts.forEach(p => {
        console.log(`- ${p.name}: ${p.image_url ? '✅ Has URL' : '❌ No URL'}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
    process.exit(1);
  }
}

// Run the upload
uploadImagesAndUpdateProducts();
