const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'database.json');

const initDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], providers: [], bookings: [], reviews: [] }, null, 2));
  }
};

const getDB = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
const saveDB = (db) => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

const genId = () => Math.random().toString(16).slice(2, 14) + Math.random().toString(16).slice(2, 14);

module.exports = { initDB, getDB, saveDB, genId };
