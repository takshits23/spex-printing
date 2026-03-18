const mongoose = require('mongoose');
const Shop = require('./models/Shop');

mongoose.connect('mongodb://localhost:27017/spex').then(async () => {
  // Delete all shops that don't have a real email (demo/seeded shops)
  const allShops = await Shop.find();
  let deleted = 0;
  for (const shop of allShops) {
    if (!shop.email || shop.email === '' || shop.password !== 'google_oauth_secret') {
      await Shop.findByIdAndDelete(shop._id);
      console.log('Deleted demo shop:', shop.name);
      deleted++;
    }
  }
  console.log(`\nDeleted ${deleted} demo shops`);
  
  const remaining = await Shop.find();
  console.log(`Remaining real shops: ${remaining.length}`);
  remaining.forEach(s => console.log('  ✓', s.name, '|', s.email));
  
  process.exit(0);
}).catch(e => {
  console.log('Error:', e.message);
  process.exit(1);
});
