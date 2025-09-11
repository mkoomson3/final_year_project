// Add this to clear old localStorage data for migration
console.log('🔄 Running product ID migration...');

// Clear old cart data that might have string IDs
const cartState = localStorage.getItem('cartState');
if (cartState) {
  try {
    const parsed = JSON.parse(cartState);
    const hasOldIds = parsed.items?.some(item => {
      const id = item._id || item.id;
      return typeof id === 'string' && /^(men|women|kids)-\d+$/.test(id);
    });
    
    if (hasOldIds) {
      console.log('🗑️ Clearing old cart data with string IDs');
      localStorage.removeItem('cartState');
    }
  } catch (e) {
    console.log('🗑️ Clearing invalid cart data');
    localStorage.removeItem('cartState');
  }
}

// Clear any other product-related cache
localStorage.removeItem('products');
localStorage.removeItem('productCache');

console.log('✅ Migration complete');
