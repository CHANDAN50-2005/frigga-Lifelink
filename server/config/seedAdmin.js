const User = require('../models/User');

const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'LifeLink Admin';

  if (!adminEmail || !adminPassword) return;

  const existing = await User.findOne({ email: adminEmail.toLowerCase() });
  if (!existing) {
    await User.create({
      name: adminName,
      email: adminEmail.toLowerCase(),
      password: adminPassword,
      role: 'admin',
      city: 'Bengaluru',
      area: 'Central',
      bio: 'Platform Administrator',
      isActive: true,
    });
    console.log(`Seeded default admin account: ${adminEmail}`);
  }
};

module.exports = seedAdmin;
