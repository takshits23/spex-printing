const mongoose = require('mongoose');
const Shop = require('./models/Shop');

mongoose.connect('mongodb://127.0.0.1:27017/spex')
  .then(() => console.log('MongoDB connected for seeding...'))
  .catch(err => console.log(err));

const seedDB = async () => {
    // Clear out existing shops so we don't accidentally duplicate
    await Shop.deleteMany({});
    
    await Shop.create([
        {
            name: 'Campus Print Hub',
            pricePerPage: 2,
            status: 'OPEN',
            upiId: 'campushub@apl'
        },
        {
            name: 'City Central Printers',
            pricePerPage: 3,
            status: 'OPEN',
            upiId: 'cityprints@okicici'
        },
        {
            name: 'QuickPrint Express',
            pricePerPage: 5,
            status: 'CLOSED',
            upiId: 'express@ybl'
        }
    ]);
    
    console.log('✅ Success! Initial Print Shops have been created in the database.');
    process.exit();
}

seedDB();
