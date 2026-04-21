const express = require('express');
const router = express.Router();
const { getDB, saveDB } = require('../database');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', async (req, res) => {
  try {
    const db = getDB();
    const users = db.users.filter(u => u.role === 'user').length;
    const providers = db.providers.length;
    const bookings = db.bookings.length;
    const revenue = db.bookings
      .filter(b => b.status === 'completed')
      .reduce((sum, b) => sum + (b.amount || 0), 0);

    res.json({ success: true, stats: { users, providers, bookings, revenue } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/users', async (req, res) => {
  try {
    const db = getDB();
    const users = db.users.map(u => {
      const safe = { ...u };
      delete safe.password;
      return safe;
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, users });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/providers', async (req, res) => {
  try {
    const db = getDB();
    const providers = db.providers.map(p => {
      const u = db.users.find(user => user._id === p.userId) || {};
      return { ...p, userId: { _id: u._id, name: u.name, email: u.email, phone: u.phone } };
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json({ success: true, providers });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/providers/:id/kyc', async (req, res) => {
  try {
    let db = getDB();
    const index = db.providers.findIndex(p => p._id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Provider not found' });

    db.providers[index].kycStatus = req.body.status;
    saveDB(db);
    res.json({ success: true, provider: db.providers[index] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/users/:id/toggle', async (req, res) => {
  try {
    let db = getDB();
    const index = db.users.findIndex(u => u._id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'User not found' });

    db.users[index].isActive = !db.users[index].isActive;
    saveDB(db);
    
    const safeUser = { ...db.users[index] };
    delete safeUser.password;
    res.json({ success: true, user: safeUser });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
