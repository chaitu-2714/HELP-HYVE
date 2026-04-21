// reviews.js
const express = require('express');
const router = express.Router();
const { getDB, saveDB, genId } = require('../database');
const { protect } = require('../middleware/auth');

router.post('/', protect, async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    let db = getDB();
    
    // Find booking
    const bookingIndex = db.bookings.findIndex(b => b._id === bookingId);
    if (bookingIndex === -1 || db.bookings[bookingIndex].hasReview) {
      return res.status(400).json({ success: false, message: 'Cannot review' });
    }
    const booking = db.bookings[bookingIndex];

    const review = {
      _id: genId(),
      bookingId, userId: req.user._id, providerId: booking.providerId, rating, comment,
      createdAt: new Date()
    };
    db.reviews.push(review);
    
    // Mark booking as reviewed
    db.bookings[bookingIndex].hasReview = true;
    
    // Update provider rating
    const providerReviews = db.reviews.filter(r => r.providerId === booking.providerId);
    const avg = providerReviews.reduce((s, r) => s + r.rating, 0) / providerReviews.length;
    
    const providerIndex = db.providers.findIndex(p => p._id === booking.providerId);
    if (providerIndex !== -1) {
      db.providers[providerIndex].rating = +avg.toFixed(1);
    }
    
    saveDB(db);
    res.status(201).json({ success: true, review });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/provider/:id', async (req, res) => {
  try {
    const db = getDB();
    let reviews = db.reviews.filter(r => r.providerId === req.params.id);
    reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    reviews = reviews.map(r => {
      const user = db.users.find(u => u._id === r.userId) || {};
      return { ...r, userId: { _id: user._id, name: user.name } };
    });
    res.json({ success: true, reviews });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
