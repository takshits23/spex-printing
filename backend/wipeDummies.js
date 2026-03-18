const mongoose = require('mongoose');

async function wipe() {
  await mongoose.connect('mongodb://localhost:27017/spex');
  // Wipe manually generated dummy shops that lack email/password fields
  await mongoose.connection.db.collection('shops').deleteMany({ email: { $exists: false } });
  console.log('Dummy shops wiped!');
  process.exit(0);
}
wipe();
