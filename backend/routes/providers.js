// ── providers.js ──────────────────────────────────────────────────
const express = require('express');
const router = express.Router();
const { getDB, saveDB, genId } = require('../database');
const { protect, authorize } = require('../middleware/auth');

// Helper to fully populate provider
const populateProvider = (p, users) => {
  if (!p) return null;
  const user = users.find(u => u._id === p.userId) || {};
  return { ...p, userId: { _id: user._id, name: user.name, phone: user.phone, email: user.email } };
};

// List all verified providers (optionally filter by category/city)
router.get('/', async (req, res) => {
  try {
    const db = getDB();
    let providers = db.providers.filter(p => p.kycStatus === 'verified');
    if (req.query.category) providers = providers.filter(p => p.category === req.query.category);
    if (req.query.city) {
      const cityRegex = new RegExp(req.query.city, 'i');
      providers = providers.filter(p => cityRegex.test(p.city));
    }
    providers.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    providers = providers.map(p => populateProvider(p, db.users));

    res.json({ success: true, providers });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Get single provider
router.get('/:id', async (req, res) => {
  try {
    const db = getDB();
    const p = db.providers.find(p => p._id === req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, provider: populateProvider(p, db.users) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Create/update my provider profile
router.post('/profile', protect, authorize('provider'), async (req, res) => {
  try {
    let db = getDB();
    const index = db.providers.findIndex(p => p.userId === req.user._id);
    
    let provider;
    if (index !== -1) {
      provider = { ...db.providers[index], ...req.body, userId: req.user._id };
      db.providers[index] = provider;
    } else {
      provider = { 
        ...req.body, 
        _id: genId(), 
        userId: req.user._id,
        price: req.body.price || 299,
        rating: 0, totalJobs: 0, earnings: 0, isAvailable: true, kycStatus: 'pending',
        location: { lat: 28.6139, lng: 77.2090 },
        createdAt: new Date()
      };
      db.providers.push(provider);
    }
    saveDB(db);
    res.json({ success: true, provider });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Toggle availability
router.patch('/toggle', protect, authorize('provider'), async (req, res) => {
  try {
    let db = getDB();
    const p = db.providers.find(p => p.userId === req.user._id);
    if (!p) return res.status(404).json({ success: false, message: 'Profile not set up' });
    
    p.isAvailable = !p.isAvailable;
    saveDB(db);
    res.json({ success: true, isAvailable: p.isAvailable });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Provider dashboard stats
router.get('/me/stats', protect, authorize('provider'), async (req, res) => {
  try {
    const db = getDB();
    const p = db.providers.find(p => p.userId === req.user._id);
    let bookings = [];
    if (p) {
      bookings = db.bookings
        .filter(b => b.providerId === p._id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(b => {
          const user = db.users.find(u => u._id === b.userId) || {};
          return { ...b, userId: { _id: user._id, name: user.name, phone: user.phone } };
        });
    }
    res.json({ success: true, provider: p, bookings });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Update real-time location
router.patch('/location', protect, authorize('provider'), async (req, res) => {
  try {
    const { lat, lng } = req.body;
    let db = getDB();
    const p = db.providers.find(p => p.userId === req.user._id);
    if (p) {
      p.location = { lat, lng };
      saveDB(db);
    }
    res.json({ success: true, location: p?.location });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
