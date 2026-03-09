const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { authenticateParent, authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// File upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Get tasks (parent sees all, kid sees their tasks)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let result;
    if (req.user.role === 'parent') {
      result = await pool.query(
        `SELECT t.*, k.name as kid_name, k.avatar as kid_avatar 
         FROM tasks t JOIN kids k ON t.kid_id=k.id 
         WHERE t.parent_id=$1 ORDER BY t.created_at DESC`,
        [req.user.id]
      );
    } else {
      result = await pool.query(
        'SELECT * FROM tasks WHERE kid_id=$1 ORDER BY created_at DESC',
        [req.user.id]
      );
    }
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get tasks for specific kid
router.get('/kid/:kidId', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM tasks WHERE kid_id=$1 ORDER BY created_at DESC',
      [req.params.kidId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create task (parent only)
router.post('/', authenticateParent, async (req, res) => {
  const { kid_id, title, description, points, due_date } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO tasks (kid_id, parent_id, title, description, points, due_date, status) 
       VALUES ($1,$2,$3,$4,$5,$6,'pending') RETURNING *`,
      [kid_id, req.user.id, title, description, points || 10, due_date]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update task (parent)
router.put('/:id', authenticateParent, async (req, res) => {
  const { title, description, points, due_date } = req.body;
  try {
    const result = await pool.query(
      `UPDATE tasks SET title=$1, description=$2, points=$3, due_date=$4 
       WHERE id=$5 AND parent_id=$6 RETURNING *`,
      [title, description, points, due_date, req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete task (parent)
router.delete('/:id', authenticateParent, async (req, res) => {
  try {
    await pool.query('DELETE FROM tasks WHERE id=$1 AND parent_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Kid marks task complete (with optional proof image)
router.put('/:id/complete', authenticateToken, upload.single('proof'), async (req, res) => {
  try {
    const proof_image = req.file ? `/uploads/${req.file.filename}` : null;
    const result = await pool.query(
      `UPDATE tasks SET status='awaiting_approval', proof_image=$1, completed_at=NOW() 
       WHERE id=$2 AND kid_id=$3 AND status='pending' RETURNING *`,
      [proof_image, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Task not found or already completed' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Parent approves task completion
router.put('/:id/approve', authenticateParent, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const taskResult = await client.query(
      `UPDATE tasks SET status='completed' WHERE id=$1 AND parent_id=$2 AND status='awaiting_approval' RETURNING *`,
      [req.params.id, req.user.id]
    );
    if (taskResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Task not found or not awaiting approval' });
    }
    const task = taskResult.rows[0];
    // Add points to kid
    await client.query('UPDATE kids SET points = points + $1 WHERE id=$2', [task.points, task.kid_id]);
    // Add +20 XP for completing a task
    await client.query('UPDATE kids SET xp = xp + 40 WHERE id=$1', [task.kid_id]);
    // Log point history
    await client.query(
      'INSERT INTO point_history (kid_id, points, reason, type) VALUES ($1,$2,$3,$4)',
      [task.kid_id, task.points, `Completed: ${task.title}`, 'earn']
    );
    // Check for badges
    const kidResult = await client.query('SELECT * FROM kids WHERE id=$1', [task.kid_id]);
    const kid = kidResult.rows[0];
    await checkAndAwardBadges(client, kid);
    await client.query('COMMIT');
    res.json({ message: 'Task approved!', task, points_awarded: task.points });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Parent rejects task
router.put('/:id/reject', authenticateParent, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE tasks SET status='pending', proof_image=NULL WHERE id=$1 AND parent_id=$2 RETURNING *`,
      [req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function checkAndAwardBadges(client, kid) {
  const completedResult = await client.query(
    "SELECT COUNT(*) FROM tasks WHERE kid_id=$1 AND status='completed'",
    [kid.id]
  );
  const completed = parseInt(completedResult.rows[0].count);

  const existingBadges = await client.query('SELECT badge_name FROM badges WHERE kid_id=$1', [kid.id]);
  const existing = existingBadges.rows.map(r => r.badge_name);

  const badgesToCheck = [
    { name: 'First Step', icon: '🌟', condition: completed >= 1 },
    { name: 'Task Hero', icon: '🦸', condition: completed >= 5 },
    { name: 'Super Star', icon: '⭐', condition: completed >= 10 },
    { name: 'Point Master', icon: '💰', condition: kid.points >= 100 },
    { name: 'Champion', icon: '🏆', condition: kid.points >= 500 },
  ];

  for (const badge of badgesToCheck) {
    if (badge.condition && !existing.includes(badge.name)) {
      await client.query(
        'INSERT INTO badges (kid_id, badge_name, badge_icon) VALUES ($1,$2,$3)',
        [kid.id, badge.name, badge.icon]
      );
    }
  }
}

module.exports = router;
