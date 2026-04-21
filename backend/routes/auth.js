const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { getDB, saveDB, genId } = require('../database');
const { generateToken, protect } = require('../middleware/auth');

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role, city } = req.body;
    let db = getDB();
    if (db.users.find(u => u.email === email.toLowerCase()))
      return res.status(400).json({ success: false, message: 'Email already registered' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: genId(),
      name, email: email.toLowerCase(), phone, password: hashedPassword,
      role: role || 'user', isActive: true, city: city || '', createdAt: new Date()
    };
    db.users.push(user);
    saveDB(db);

    const safeUser = { ...user };
    delete safeUser.password;
    res.status(201).json({ success: true, token: generateToken(user._id), user: safeUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDB();
    const user = db.users.find(u => u.email === email.toLowerCase());
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ success: false, message: 'Wrong email or password' });
    
    const safeUser = { ...user };
    delete safeUser.password;
    res.json({ success: true, token: generateToken(user._id), user: safeUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Me
router.get('/me', protect, (req, res) => res.json({ success: true, user: req.user }));

module.exports = router;
