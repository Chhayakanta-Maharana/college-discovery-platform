// collegeView - Express Server
const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration: allow local dev and deployed frontend origins.
let parsedFrontendUrls = [];
if (process.env.FRONTEND_URL) {
  // Split comma separated list, trim whitespaces, and remove trailing slashes
  parsedFrontendUrls = process.env.FRONTEND_URL.split(',').map(url => url.trim().replace(/\/$/, ''));
}

const allowedOrigins = [
  'http://localhost:5173',
  'https://college-discovery-platform-nine-eta.vercel.app',
  ...parsedFrontendUrls
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow non-browser requests like curl/postman
    // Normalize origin by removing trailing slash if present
    const normalizedOrigin = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }
    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Initialize DB tables (no auto-seed - use node seed.js instead)
const initDb = async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS colleges (
        id SERIAL PRIMARY KEY,
        csv_id INTEGER,
        name VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        state VARCHAR(100),
        city VARCHAR(100),
        district VARCHAR(100),
        pin_code VARCHAR(20),
        rating DECIMAL(3,1) DEFAULT 4.0,
        fees INTEGER NOT NULL DEFAULT 50000,
        avg_package DECIMAL(6,2),
        highest_package DECIMAL(6,2),
        description TEXT,
        image_url TEXT,
        website TEXT,
        established INTEGER,
        ownership VARCHAR(50) NOT NULL DEFAULT 'Private',
        stream VARCHAR(50) NOT NULL DEFAULT 'Arts'
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS saved_colleges (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        college_id INTEGER REFERENCES colleges(id) ON DELETE CASCADE,
        saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, college_id)
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        college_id INTEGER REFERENCES colleges(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        branch VARCHAR(255) NOT NULL,
        duration VARCHAR(50) NOT NULL,
        fees INTEGER NOT NULL,
        avg_package DECIMAL(6,2),
        highest_package DECIMAL(6,2)
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        college_id INTEGER REFERENCES colleges(id) ON DELETE CASCADE,
        user_name VARCHAR(255) NOT NULL,
        rating DECIMAL(2,1) NOT NULL,
        comment TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create Indexes for high-performance query execution
    await db.query(`CREATE INDEX IF NOT EXISTS idx_colleges_state ON colleges(state);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_colleges_stream ON colleges(stream);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_colleges_ownership ON colleges(ownership);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_courses_college_id ON courses(college_id);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_courses_branch ON courses(branch);`);

    console.log('Database tables and performance indexes ready.');
  } catch (err) {
    console.error('Error initializing database:', err.message);
  }
};

initDb();

// Mount Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/colleges', require('./routes/colleges'));

app.get('/', (req, res) => {
  res.json({ message: 'collegeView API is running!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
