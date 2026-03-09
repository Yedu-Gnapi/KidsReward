const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
require('dotenv').config();

// Register parent
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const existing = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role',
      [name, email, hashed, 'parent']
    );
    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET_KEY,
      { expiresIn: '24h' }
    );
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login parent
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET_KEY,
      { expiresIn: '24h' }
    );
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Kid QR login
router.post('/kid-login', async (req, res) => {
  const { qr_token } = req.body;
  try {
    const result = await pool.query(
      'SELECT k.*, u.name as parent_name FROM kids k JOIN users u ON k.parent_id=u.id WHERE k.qr_token=$1',
      [qr_token]
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid QR code' });
    }
    const kid = result.rows[0];
    const token = jwt.sign(
      { id: kid.id, name: kid.name, role: 'kid', parent_id: kid.parent_id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: '12h' }
    );
    res.json({ token, kid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
