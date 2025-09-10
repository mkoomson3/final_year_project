const fs = require('fs');
const path = require('path');

// Read the products file
const productsPath = path.join(__dirname, 'public', 'data', 'Products.json');
const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

// Generate unique IDs
let menCounter = 1;
let womenCounter = 1;

const updatedProducts = products.map(product => {
  if (product.category === 'men') {
    return {
      ...product,
      id: `men-${menCounter++}`
    };
  } else if (product.category === 'women') {
    return {
      ...product,
      id: `women-${womenCounter++}`
    };
  }
  return product;
});

// Write the updated products back to the file
fs.writeFileSync(productsPath, JSON.stringify(updatedProducts, null, 2));

console.log(`Fixed ${updatedProducts.length} products with unique IDs`);
console.log(`Men products: ${menCounter - 1}`);
console.log(`Women products: ${womenCounter - 1}`);
