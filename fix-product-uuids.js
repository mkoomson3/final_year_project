const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

// Read the current products file
const productsPath = path.join(__dirname, 'public/data/Products_fixed.json');
const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

// Create a mapping from old IDs to new UUIDs
const idMapping = {};

// Update each product with a UUID
const updatedProducts = products.map(product => {
  const newId = uuidv4();
  idMapping[product.id] = newId;
  
  return {
    ...product,
    id: newId
  };
});

// Write the updated products file
fs.writeFileSync(productsPath, JSON.stringify(updatedProducts, null, 2));

// Write the ID mapping file for reference
fs.writeFileSync(
  path.join(__dirname, 'product-id-mapping.json'), 
  JSON.stringify(idMapping, null, 2)
);

console.log('Products updated with UUIDs');
console.log('ID mapping saved to product-id-mapping.json');
console.log(`Updated ${updatedProducts.length} products`);
