const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const { initDB } = require('./database');

const app = express();

// Initialize Local JSON Database
initDB();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/users',     require('./routes/users'));
app.use('/api/providers', require('./routes/providers'));
app.use('/api/bookings',  require('./routes/bookings'));
app.use('/api/reviews',   require('./routes/reviews'));
app.use('/api/admin',     require('./routes/admin'));

// Health
app.get('/api/health', (req, res) => res.json({ status: 'OK', app: 'HelpHive' }));

// Error handler
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server Error' });
});

// Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log('✅ Local JSON Database Initialized');
    console.log(`🐝 HelpHive running on http://localhost:${PORT}`);
});
