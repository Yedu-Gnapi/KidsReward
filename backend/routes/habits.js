const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { authenticateParent, authenticateToken } = require('../middleware/auth');

// Get habits for a kid
router.get('/kid/:kidId', authenticateToken, async (req, res) => {
  try {
    const habits = await pool.query(
      'SELECT * FROM habits WHERE kid_id=$1 ORDER BY created_at',
      [req.params.kidId]
    );
    // Get today's completion
    const today = new Date().toISOString().split('T')[0];
    const completed = await pool.query(
      'SELECT habit_id FROM habit_logs WHERE kid_id=$1 AND completed_date=$2',
      [req.params.kidId, today]
    );
    const completedIds = completed.rows.map(r => r.habit_id);
    const result = habits.rows.map(h => ({ ...h, completed_today: completedIds.includes(h.id) }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create habit (parent)
router.post('/', authenticateParent, async (req, res) => {
  const { kid_id, title, icon, category, points } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO habits (kid_id, parent_id, title, icon, category, points) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [kid_id, req.user.id, title, icon || '⭐', category || 'general', points || 5]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete habit (parent)
router.delete('/:id', authenticateParent, async (req, res) => {
  try {
    await pool.query('DELETE FROM habits WHERE id=$1 AND parent_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Habit deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark habit complete (kid)
router.post('/:id/complete', authenticateToken, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const habitResult = await client.query('SELECT * FROM habits WHERE id=$1', [req.params.id]);
    const habit = habitResult.rows[0];
    if (!habit) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Habit not found' }); }
    await client.query(
      'INSERT INTO habit_logs (habit_id, kid_id, completed_date) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',
      [req.params.id, req.user.id, today]
    );
    await client.query('UPDATE kids SET points = points + $1 WHERE id=$2', [habit.points, req.user.id]);
    // Add +20 XP for completing a habit
    await client.query('UPDATE kids SET xp = xp + 40 WHERE id=$1', [req.user.id]);
    await client.query(
      'INSERT INTO point_history (kid_id, points, reason, type) VALUES ($1,$2,$3,$4)',
      [req.user.id, habit.points, `Habit: ${habit.title}`, 'earn']
    );
    await client.query('COMMIT');
    res.json({ message: 'Habit completed!', points_earned: habit.points });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Get habit streaks
router.get('/kid/:kidId/streaks', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT h.id, h.title, h.icon, COUNT(hl.id) as total_days
       FROM habits h LEFT JOIN habit_logs hl ON h.id=hl.habit_id AND hl.kid_id=$1
       WHERE h.kid_id=$1 GROUP BY h.id`,
      [req.params.kidId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Dashboard stats
router.get('/dashboard/parent', authenticateParent, async (req, res) => {
  try {
    const kids = await pool.query('SELECT COUNT(*) FROM kids WHERE parent_id=$1', [req.user.id]);
    const pending = await pool.query(
      "SELECT COUNT(*) FROM tasks t JOIN kids k ON t.kid_id=k.id WHERE k.parent_id=$1 AND t.status='pending'",
      [req.user.id]
    );
    const completed = await pool.query(
      "SELECT COUNT(*) FROM tasks t JOIN kids k ON t.kid_id=k.id WHERE k.parent_id=$1 AND t.status='completed'",
      [req.user.id]
    );
    const awaiting = await pool.query(
      "SELECT COUNT(*) FROM tasks t JOIN kids k ON t.kid_id=k.id WHERE k.parent_id=$1 AND t.status='awaiting_approval'",
      [req.user.id]
    );
    const pendingRewards = await pool.query(
      "SELECT COUNT(*) FROM redeemed_rewards rr JOIN kids k ON rr.kid_id=k.id WHERE k.parent_id=$1 AND rr.status='pending'",
      [req.user.id]
    );
    res.json({
      total_kids: parseInt(kids.rows[0].count),
      pending_tasks: parseInt(pending.rows[0].count),
      completed_tasks: parseInt(completed.rows[0].count),
      awaiting_approval: parseInt(awaiting.rows[0].count),
      pending_rewards: parseInt(pendingRewards.rows[0].count)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
