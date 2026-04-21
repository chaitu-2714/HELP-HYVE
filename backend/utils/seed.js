require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const { Provider, Booking } = require('../models/index');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/helphive');
  console.log('Connected');

  await User.deleteMany({});
  await Provider.deleteMany({});
  await Booking.deleteMany({});

  const users = await User.create([
    { name: 'Arun Kumar',   email: 'user@demo.com',     phone: '9876543210', password: 'demo123', role: 'user',     city: 'Chennai' },
    { name: 'Admin User',   email: 'admin@demo.com',    phone: '9876543211', password: 'demo123', role: 'admin',    city: 'Chennai' },
    { name: 'Ravi Sharma',  email: 'provider@demo.com', phone: '9876543212', password: 'demo123', role: 'provider', city: 'Chennai' },
    { name: 'Meena Devi',   email: 'meena@demo.com',    phone: '9876543213', password: 'demo123', role: 'provider', city: 'Chennai' },
  ]);

  await Provider.create([
    { userId: users[2]._id, category: 'Electrician', skills: ['Wiring', 'Fan fitting', 'MCB'], experience: 7, bio: '7 years of experience. Clean and reliable work guaranteed.', city: 'Chennai', price: 350, rating: 4.7, totalJobs: 134, kycStatus: 'verified', isAvailable: true },
    { userId: users[3]._id, category: 'Plumber', skills: ['Pipe repair', 'Tap fitting', 'Drain cleaning'], experience: 5, bio: 'Quick response, honest pricing. Available 7 days a week.', city: 'Chennai', price: 299, rating: 4.9, totalJobs: 89, kycStatus: 'verified', isAvailable: true },
  ]);

  console.log('✅ Seed complete');
  console.log('  user@demo.com / demo123');
  console.log('  provider@demo.com / demo123');
  console.log('  admin@demo.com / demo123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
