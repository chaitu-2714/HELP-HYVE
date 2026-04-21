const jwt = require('jsonwebtoken');
const { getDB } = require('../database');

exports.protect = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'Not logged in' });
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    
    const db = getDB();
    const user = db.users.find(u => u._id === decoded.id);
    
    if (!user || !user.isActive) return res.status(401).json({ success: false, message: 'User not found' });
    
    const safeUser = { ...user };
    delete safeUser.password;
    req.user = safeUser;
    
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ success: false, message: 'Access denied' });
  next();
};

exports.generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
