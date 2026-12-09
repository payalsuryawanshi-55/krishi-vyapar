const mongoose = require('mongoose');
const env = require('../config/env');
const User = require('../models/User');

const seedOwner = async () => {
  const name = process.env.SEED_OWNER_NAME || 'Krishi Vyapar Owner';
  const mobile = process.env.SEED_OWNER_MOBILE || '9876543210';
  const password = process.env.SEED_OWNER_PASSWORD || 'Owner@123';

  try {
    await mongoose.connect(env.MONGO_URI);

    const existing = await User.findOne({ mobile });
    if (existing) {
      console.log(`Owner already exists with mobile: ${mobile}`);
      process.exit(0);
    }

    await User.create({
      name,
      mobile,
      passwordHash: password,
      role: 'owner',
      permissions: ['*'],
      isActive: true,
    });

    console.log(`Owner seeded successfully! Mobile: ${mobile}`);
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed owner:', error.message);
    process.exit(1);
  }
};

seedOwner();
