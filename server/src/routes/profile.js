const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/subjects', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM subjects ORDER BY subject_name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/interests', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM interests ORDER BY interest_name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;