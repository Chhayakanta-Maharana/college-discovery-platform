const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');
const jwt = require('jsonwebtoken');

// GET /api/colleges - List with search, filters, pagination
router.get('/', async (req, res) => {
  try {
    const {
      search, state, minFees, maxFees, minRating,
      ownership, stream, branch, sort,
      page = 1, limit = 10
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    let conditions = ['1=1'];
    let params = [];
    let idx = 1;

    if (search) {
      conditions.push(`(c.name ILIKE $${idx} OR c.location ILIKE $${idx} OR c.state ILIKE $${idx} OR c.city ILIKE $${idx} OR c.description ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }
    if (state && state !== 'All') {
      conditions.push(`c.state = $${idx}`);
      params.push(state);
      idx++;
    }
    if (minFees) { conditions.push(`c.fees >= $${idx}`); params.push(parseInt(minFees)); idx++; }
    if (maxFees) { conditions.push(`c.fees <= $${idx}`); params.push(parseInt(maxFees)); idx++; }
    if (minRating) { conditions.push(`c.rating >= $${idx}`); params.push(parseFloat(minRating)); idx++; }
    if (ownership && ownership !== 'All') { conditions.push(`c.ownership ILIKE $${idx}`); params.push(ownership); idx++; }
    if (stream && stream !== 'All') { conditions.push(`c.stream ILIKE $${idx}`); params.push(stream); idx++; }
    if (branch) {
      conditions.push(`c.id IN (SELECT college_id FROM courses WHERE branch ILIKE $${idx} OR name ILIKE $${idx})`);
      params.push(`%${branch}%`);
      idx++;
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    let orderBy = 'ORDER BY c.id ASC';
    if (sort === 'rating_desc') orderBy = 'ORDER BY c.rating DESC';
    else if (sort === 'fees_asc') orderBy = 'ORDER BY c.fees ASC';
    else if (sort === 'fees_desc') orderBy = 'ORDER BY c.fees DESC';
    else if (sort === 'name_asc') orderBy = 'ORDER BY c.name ASC';

    const countRes = await db.query(`SELECT COUNT(*) FROM colleges c ${where}`, params);
    const totalItems = parseInt(countRes.rows[0].count);
    const totalPages = Math.ceil(totalItems / parseInt(limit));

    const dataRes = await db.query(
      `SELECT c.* FROM colleges c ${where} ${orderBy} LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, parseInt(limit), offset]
    );

    res.json({ colleges: dataRes.rows, pagination: { totalItems, totalPages, currentPage: parseInt(page), limit: parseInt(limit) } });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// GET /api/colleges/compare?ids=1,2,3
router.get('/compare', async (req, res) => {
  try {
    const { ids } = req.query;
    if (!ids) return res.status(400).json({ msg: 'No IDs provided' });
    const idList = ids.split(',').map(Number).filter(Boolean);
    if (!idList.length) return res.status(400).json({ msg: 'Invalid IDs' });
    const placeholders = idList.map((_, i) => `$${i + 1}`).join(',');
    const { rows } = await db.query(`SELECT * FROM colleges WHERE id IN (${placeholders})`, idList);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// GET /api/colleges/saved/all
router.get('/saved/all', auth, async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT c.* FROM colleges c INNER JOIN saved_colleges s ON s.college_id = c.id WHERE s.user_id = $1`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// GET /api/colleges/states - Get unique states for filter
router.get('/states', async (req, res) => {
  try {
    const { rows } = await db.query(`SELECT DISTINCT state FROM colleges WHERE state IS NOT NULL AND state != '' ORDER BY state ASC`);
    res.json(rows.map(r => r.state));
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// GET /api/colleges/:id
router.get('/:id', async (req, res) => {
  try {
    const collegeId = parseInt(req.params.id);
    let userId = null;
    const authHeader = req.header('Authorization');
    if (authHeader) {
      try {
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
        userId = decoded.user.id;
      } catch (e) { /* invalid token, continue as guest */ }
    }

    const colRes = await db.query('SELECT * FROM colleges WHERE id = $1', [collegeId]);
    if (!colRes.rows.length) return res.status(404).json({ msg: 'College not found' });

    const college = colRes.rows[0];
    const coursesRes = await db.query('SELECT * FROM courses WHERE college_id = $1', [collegeId]);
    const reviewsRes = await db.query('SELECT * FROM reviews WHERE college_id = $1 ORDER BY created_at DESC LIMIT 20', [collegeId]);

    let isSaved = false;
    if (userId) {
      const savedRes = await db.query('SELECT 1 FROM saved_colleges WHERE user_id = $1 AND college_id = $2', [userId, collegeId]);
      isSaved = savedRes.rows.length > 0;
    }

    res.json({ ...college, courses: coursesRes.rows, reviews: reviewsRes.rows, isSaved });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// POST /api/colleges/:id/save
router.post('/:id/save', auth, async (req, res) => {
  try {
    const collegeId = parseInt(req.params.id);
    await db.query('INSERT INTO saved_colleges (user_id, college_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [req.user.id, collegeId]);
    res.json({ msg: 'Saved', collegeId });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// DELETE /api/colleges/:id/unsave
router.delete('/:id/unsave', auth, async (req, res) => {
  try {
    const collegeId = parseInt(req.params.id);
    await db.query('DELETE FROM saved_colleges WHERE user_id = $1 AND college_id = $2', [req.user.id, collegeId]);
    res.json({ msg: 'Unsaved', collegeId });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// POST /api/colleges/:id/review
router.post('/:id/review', async (req, res) => {
  try {
    const collegeId = parseInt(req.params.id);
    const { user_name, rating, comment } = req.body;
    if (!user_name || !rating || !comment) return res.status(400).json({ msg: 'All fields required' });

    const review = await db.query(
      'INSERT INTO reviews (college_id, user_name, rating, comment) VALUES ($1,$2,$3,$4) RETURNING *',
      [collegeId, user_name, parseFloat(rating), comment]
    );

    const avgRes = await db.query('SELECT AVG(rating) FROM reviews WHERE college_id = $1', [collegeId]);
    await db.query('UPDATE colleges SET rating = $1 WHERE id = $2', [parseFloat(avgRes.rows[0].avg).toFixed(1), collegeId]);

    res.json(review.rows[0]);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
