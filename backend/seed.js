// seed.js - Run this once to import colleges.csv into your database
// Usage: node seed.js

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const db = require('./db');
require('dotenv').config();

// Stream assignments for states
const stateStreams = {
  'Gujarat': 'Engineering',
  'Karnataka': 'Engineering',
  'Maharashtra': 'Management',
  'West Bengal': 'Arts',
  'Telangana': 'Commerce',
  'Andhra Pradesh': 'Commerce',
  'Tamil Nadu': 'Engineering',
  'Kerala': 'Arts',
  'Uttar Pradesh': 'Arts',
  'Rajasthan': 'Engineering',
  'Punjab': 'Management',
  'Haryana': 'Management',
  'Bihar': 'Arts',
  'Madhya Pradesh': 'Arts',
  'Chhatisgarh': 'Arts',
  'Odisha': 'Arts',
  'Assam': 'Arts',
  'Himachal Pradesh': 'Arts',
  'Uttrakhand': 'Arts',
  'Jammu and Kashmir': 'Arts',
  'Puducherry': 'Commerce',
  'Daman & Diu': 'Commerce',
};

// Deterministic but varied enrichment based on id
function enrichCollege(id, state, name) {
  const n = parseInt(id) || 100;
  const fees = [30000, 48000, 75000, 120000, 198000, 220000, 280000, 350000, 450000][n % 9];
  const rating = (3.5 + (n % 15) * 0.1).toFixed(1);
  const avg_package = (4.5 + (n % 12) * 0.5).toFixed(2);
  const highest_package = (parseFloat(avg_package) * 2.2 + (n % 5)).toFixed(2);
  const established = 1940 + (n % 80);
  const ownership = n % 3 === 0 ? 'Public' : 'Private';
  const stream = stateStreams[state] || 'Arts';

  const nameLower = name.toLowerCase();
  const stream2 =
    nameLower.includes('iit') || nameLower.includes('nit') ||
    nameLower.includes('engineering') || nameLower.includes('tech') || nameLower.includes('polytechnic') ? 'Engineering' :
    nameLower.includes('management') || nameLower.includes('mba') || nameLower.includes('business') || nameLower.includes('commerce') || nameLower.includes('bba') ? 'Management' :
    nameLower.includes('bcom') || nameLower.includes('b.com') ? 'Commerce' :
    nameLower.includes('arts') || nameLower.includes('law') || nameLower.includes('social') ? 'Arts' :
    nameLower.includes('science') || nameLower.includes('pharmacy') || nameLower.includes('nursing') || nameLower.includes('medical') ? 'Science' :
    stream;

  return {
    rating: parseFloat(rating) > 5 ? 5.0 : parseFloat(rating),
    fees,
    avg_package: parseFloat(avg_package),
    highest_package: parseFloat(highest_package),
    established,
    ownership,
    stream: stream2,
  };
}

async function seed() {
  try {
    console.log('Setting up schema...');

    // Drop & recreate tables
    await db.query(`DROP TABLE IF EXISTS reviews, courses, saved_colleges, colleges CASCADE;`);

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
        fees INTEGER NOT NULL,
        avg_package DECIMAL(6,2),
        highest_package DECIMAL(6,2),
        description TEXT,
        image_url TEXT,
        website TEXT,
        established INTEGER,
        ownership VARCHAR(50) NOT NULL,
        stream VARCHAR(50) NOT NULL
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

    console.log('Schema ready. Reading CSV...');

    const csvPath = path.join(__dirname, 'colleges.csv');
    const rows = [];

    await new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', (row) => rows.push(row))
        .on('end', resolve)
        .on('error', reject);
    });

    // Limit to first 150 rows to speed up remote cloud database insertion
    const limit = 150;
    const slicedRows = rows.slice(0, limit);
    console.log(`Read ${rows.length} rows from CSV. Slicing to first ${slicedRows.length} colleges for fast seeding...`);

    let inserted = 0;
    const BATCH = 50;

    for (let i = 0; i < slicedRows.length; i += BATCH) {
      const batch = slicedRows.slice(i, i + BATCH);

      for (const row of batch) {
        const {
          id: csvId,
          state = '',
          name = 'Unknown College',
          city = '',
          district = '',
          pin_code = '',
        } = row;

        if (!name || name.trim() === '') continue;

        const cleanName = name.trim().replace(/"/g, '').replace(/\s+/g, ' ');
        const location = [city, state].filter(Boolean).join(', ') || state || 'India';
        const enriched = enrichCollege(csvId, state, cleanName);

        const description = `${cleanName} is a ${enriched.ownership.toLowerCase()} institution located in ${location}. Established in ${enriched.established}, it offers programs across ${enriched.stream} disciplines with competitive placement records.`;

        // Use deterministic Unsplash photos based on stream
        const imageMap = {
          Engineering: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80',
          Management: 'https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?auto=format&fit=crop&w=800&q=80',
          Commerce: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
          Arts: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
          Science: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=800&q=80',
        };
        const image_url = imageMap[enriched.stream] || imageMap.Arts;

        try {
          const res = await db.query(
            `INSERT INTO colleges (csv_id, name, location, state, city, district, pin_code, rating, fees, avg_package, highest_package, description, image_url, website, established, ownership, stream)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING id`,
            [
              parseInt(csvId) || null,
              cleanName,
              location,
              state,
              city,
              district,
              pin_code,
              enriched.rating,
              enriched.fees,
              enriched.avg_package,
              enriched.highest_package,
              description,
              image_url,
              `https://www.google.com/search?q=${encodeURIComponent(cleanName)}`,
              enriched.established,
              enriched.ownership,
              enriched.stream,
            ]
          );
          const collegeId = res.rows[0].id;

          // Add 1-2 courses per college
          const courseOptions = {
            Engineering: [
              { name: 'B.Tech', branch: 'Computer Science & Engineering', duration: '4 Years' },
              { name: 'B.Tech', branch: 'Electronics & Communication', duration: '4 Years' },
            ],
            Management: [
              { name: 'MBA', branch: 'General Management', duration: '2 Years' },
              { name: 'BBA', branch: 'Business Administration', duration: '3 Years' },
            ],
            Commerce: [
              { name: 'B.Com', branch: 'Honours', duration: '3 Years' },
              { name: 'B.Com', branch: 'Finance & Accounting', duration: '3 Years' },
            ],
            Arts: [
              { name: 'BA', branch: 'Economics Honours', duration: '3 Years' },
              { name: 'BA', branch: 'English Honours', duration: '3 Years' },
            ],
            Science: [
              { name: 'B.Sc', branch: 'Physics', duration: '3 Years' },
              { name: 'B.Sc', branch: 'Computer Science', duration: '3 Years' },
            ],
          };

          const courses = courseOptions[enriched.stream] || courseOptions.Arts;
          for (const c of courses.slice(0, 1)) {
            await db.query(
              `INSERT INTO courses (college_id, name, branch, duration, fees, avg_package, highest_package) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
              [collegeId, c.name, c.branch, c.duration, enriched.fees, enriched.avg_package, enriched.highest_package]
            );
          }

          inserted++;
        } catch (err) {
          // Skip duplicates or invalid rows silently
        }
      }

      console.log(`Inserted ${Math.min(i + BATCH, slicedRows.length)} / ${slicedRows.length} colleges...`);
    }

    console.log(`\n✅ Done! Inserted ${inserted} colleges into the database.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
