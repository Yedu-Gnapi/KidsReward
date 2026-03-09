const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { authenticateParent, authenticateToken } = require('../middleware/auth');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

// Get all kids for parent
router.get('/', authenticateParent, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM kids WHERE parent_id=$1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create kid profile
router.post('/', authenticateParent, async (req, res) => {
  const { name, age, avatar } = req.body;
  const qr_token = uuidv4();
  try {
    const result = await pool.query(
      'INSERT INTO kids (parent_id, name, age, avatar, qr_token) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [req.user.id, name, age, avatar || '🦄', qr_token]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update kid
router.put('/:id', authenticateParent, async (req, res) => {
  const { name, age, avatar } = req.body;
  try {
    const result = await pool.query(
      'UPDATE kids SET name=$1, age=$2, avatar=$3 WHERE id=$4 AND parent_id=$5 RETURNING *',
      [name, age, avatar, req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete kid
router.delete('/:id', authenticateParent, async (req, res) => {
  try {
    await pool.query('DELETE FROM kids WHERE id=$1 AND parent_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Kid deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate QR code for kid
router.get('/:id/qr', authenticateParent, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM kids WHERE id=$1 AND parent_id=$2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Kid not found' });
    const kid = result.rows[0];
    // QR encodes a full URL so the phone can open the kid login page directly.
    // FRONTEND_URL must be set to your machine's LAN IP (e.g. http://192.168.1.10:3010)
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3010';
    const kidLoginUrl = `${frontendUrl}/kid-login?token=${kid.qr_token}`;
    const qrImage = await QRCode.toDataURL(kidLoginUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#6C63FF', light: '#FFFFFF' }
    });
    res.json({ qr_image: qrImage, qr_token: kid.qr_token, kid_login_url: kidLoginUrl, kid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single kid (for kid dashboard after QR login)
router.get('/profile/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM kids WHERE id=$1', [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get kid point history
router.get('/:id/points', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM point_history WHERE kid_id=$1 ORDER BY created_at DESC LIMIT 20',
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get kid badges
router.get('/:id/badges', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM badges WHERE kid_id=$1 ORDER BY earned_at DESC',
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
