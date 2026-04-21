const express = require('express');
const router = express.Router();
const { getDB, saveDB, genId } = require('../database');
const { protect, authorize } = require('../middleware/auth');

const populateBooking = (b, db) => {
  const user = db.users.find(u => u._id === b.userId) || {};
  let provider = null;
  if (b.providerId) {
    const rawProvider = db.providers.find(p => p._id === b.providerId) || {};
    const pUser = db.users.find(u => u._id === rawProvider.userId) || {};
    provider = { ...rawProvider, userId: { _id: pUser._id, name: pUser.name, phone: pUser.phone, email: pUser.email } };
  }
  return { ...b, userId: { _id: user._id, name: user.name, phone: user.phone, email: user.email }, providerId: provider };
};

// Create booking
router.post('/', protect, authorize('user'), async (req, res) => {
  try {
    const { category, description, address, city, date, time, isUrgent, paymentMode, hours } = req.body;
    const dur = hours || 1;
    const HOURLY_RATE = 250;
    
    let db = getDB();

    // Find best available provider
    const cityRegex = new RegExp(city, 'i');
    let providers = db.providers.filter(p => p.category === category && cityRegex.test(p.city) && p.isAvailable && p.kycStatus === 'verified');
    providers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    const provider = providers[0] || null;

    let amount = Number(dur) * HOURLY_RATE;
    if (isUrgent === true || isUrgent === 'true') amount *= 1.5;
    if (!amount || amount <= 0) amount = HOURLY_RATE;

    const booking = {
      _id: genId(),
      bookingId: 'HH' + Date.now().toString(36).toUpperCase(),
      userId: req.user._id,
      providerId: provider?._id || null,
      category, description, address, city, date, time,
      isUrgent: isUrgent === true || isUrgent === 'true',
      status: 'pending',
      paymentMode: paymentMode || 'cash',
      amount: Math.round(amount),
      hours: dur,
      isPaid: false,
      note: '',
      hasReview: false,
      location: req.body.location || { lat: 28.6139, lng: 77.2090 },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    db.bookings.push(booking);
    saveDB(db);

    res.status(201).json({ success: true, booking: populateBooking(booking, db) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// My bookings
router.get('/my', protect, async (req, res) => {
  try {
    const db = getDB();
    let bookings = [];
    if (req.user.role === 'user') {
      bookings = db.bookings.filter(b => b.userId === req.user._id);
    } else if (req.user.role === 'provider') {
      const p = db.providers.find(p => p.userId === req.user._id);
      if (p) bookings = db.bookings.filter(b => b.providerId === p._id);
    }
    bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    bookings = bookings.map(b => populateBooking(b, db));

    res.json({ success: true, bookings });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// All bookings (admin)
router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const db = getDB();
    let bookings = db.bookings.map(b => populateBooking(b, db));
    bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, bookings });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Update status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    let db = getDB();
    const index = db.bookings.findIndex(b => b._id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Not found' });
    
    db.bookings[index].status = req.body.status;
    if (req.body.status === 'completed') db.bookings[index].isPaid = true;
    db.bookings[index].updatedAt = new Date();
    saveDB(db);

    res.json({ success: true, booking: populateBooking(db.bookings[index], db) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Cancel booking
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    let db = getDB();
    const index = db.bookings.findIndex(b => b._id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Not found' });
    
    db.bookings[index].status = 'cancelled';
    db.bookings[index].updatedAt = new Date();
    saveDB(db);

    res.json({ success: true, booking: populateBooking(db.bookings[index], db) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Get tracking info
router.get('/:id/track', protect, async (req, res) => {
  try {
    const db = getDB();
    const booking = db.bookings.find(b => b._id === req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Not found' });
    
    const provider = db.providers.find(p => p._id === booking.providerId);
    res.json({ 
      success: true, 
      providerLocation: provider?.location,
      userLocation: booking.location,
      status: booking.status
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Process payment
router.post('/:id/pay', protect, async (req, res) => {
  try {
    let db = getDB();
    const index = db.bookings.findIndex(b => b._id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Not found' });
    
    db.bookings[index].isPaid = true;
    db.bookings[index].updatedAt = new Date();
    saveDB(db);
    
    res.json({ success: true, message: 'Payment successful', booking: populateBooking(db.bookings[index], db) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
