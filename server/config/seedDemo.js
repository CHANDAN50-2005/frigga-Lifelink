require('dotenv').config();
const connectDB = require('./db');
const seedAdmin = require('./seedAdmin');
const User = require('../models/User');
const Item = require('../models/Item');
const { runMatchingForItem } = require('../services/matchingService');

const seedDemo = async () => {
  await connectDB();
  await seedAdmin();

  const existingItems = await Item.countDocuments();
  if (existingItems > 0) {
    console.log(`Database already has ${existingItems} item(s). Skipping demo seed.`);
    process.exit(0);
  }

  let alice = await User.findOne({ email: 'alice@lifelink.demo' });
  if (!alice) {
    alice = await User.create({
      name: 'Alice Sharma',
      email: 'alice@lifelink.demo',
      password: 'Password123!',
      city: 'Bengaluru',
      area: 'Indiranagar',
      bio: 'Frequent metro commuter in Bengaluru.',
    });
  }

  let bob = await User.findOne({ email: 'bob@lifelink.demo' });
  if (!bob) {
    bob = await User.create({
      name: 'Bob Nair',
      email: 'bob@lifelink.demo',
      password: 'Password123!',
      city: 'Bengaluru',
      area: 'Koramangala',
      bio: 'Helping return lost items around Koramangala & Indiranagar.',
    });
  }

  const today = new Date();
  const yesterday = new Date(Date.now() - 86400000);

  const lost1 = await Item.create({
    reporter: alice._id,
    type: 'lost',
    title: 'Sony WH-1000XM5 Wireless Headphones',
    category: 'Electronics',
    description: 'Matte black Sony noise cancelling headphones inside a gray hard carrying case. Left near Indiranagar Metro.',
    color: 'Black',
    brand: 'Sony',
    date: yesterday,
    city: 'Bengaluru',
    area: 'Indiranagar',
    approximateLocation: { addressLabel: 'Indiranagar, Bengaluru', lat: 12.9784, lng: 77.6408 },
  });

  const found1 = await Item.create({
    reporter: bob._id,
    type: 'found',
    title: 'Sony WH-1000XM5 Headphones with Case',
    category: 'Electronics',
    description: 'Found black wireless Sony headphones in a gray zip case on a bench outside Indiranagar Metro Station.',
    color: 'Black',
    brand: 'Sony',
    date: today,
    city: 'Bengaluru',
    area: 'Indiranagar',
    approximateLocation: { addressLabel: 'Indiranagar Metro, Bengaluru', lat: 12.9788, lng: 77.6412 },
    verificationQuestion: 'What sticker or item is tucked inside the mesh pocket of the gray case?',
  });

  const found2 = await Item.create({
    reporter: bob._id,
    type: 'found',
    title: 'Fossil Brown Leather Wallet',
    category: 'Wallets & Bags',
    description: 'Found a brown leather Fossil bifold wallet near Koramangala 4th Block coffee shop.',
    color: 'Brown',
    brand: 'Fossil',
    date: today,
    city: 'Bengaluru',
    area: 'Koramangala',
    approximateLocation: { addressLabel: 'Koramangala 4th Block, Bengaluru', lat: 12.9352, lng: 77.6245 },
    verificationQuestion: 'Name two cards or a personal photo kept inside the wallet.',
  });

  await runMatchingForItem(lost1);
  await runMatchingForItem(found1);
  await runMatchingForItem(found2);

  console.log('Demo data seeded! Demo users: alice@lifelink.demo / bob@lifelink.demo (Password123!)');
  process.exit(0);
};

seedDemo().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
