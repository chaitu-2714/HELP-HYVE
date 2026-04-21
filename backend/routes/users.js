// users.js
const express = require('express');
const router = express.Router();
const { getDB, saveDB } = require('../database');
const { protect } = require('../middleware/auth');

router.get('/profile', protect, (req, res) => res.json({ success: true, user: req.user }));

router.patch('/profile', protect, async (req, res) => {
  try {
    let db = getDB();
    const index = db.users.findIndex(u => u._id === req.user._id);
    if (index === -1) return res.status(404).json({ success: false, message: 'User not found' });
    
    db.users[index] = { 
      ...db.users[index], 
      name: req.body.name || db.users[index].name, 
      phone: req.body.phone || db.users[index].phone, 
      city: req.body.city || db.users[index].city 
    };
    saveDB(db);
    
    const safeUser = { ...db.users[index] };
    delete safeUser.password;
    res.json({ success: true, user: safeUser });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
