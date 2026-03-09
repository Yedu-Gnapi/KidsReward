const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { authenticateParent, authenticateToken } = require('../middleware/auth');

// Get all rewards
router.get('/', authenticateToken, async (req, res) => {
  try {
    let result;
    if (req.user.role === 'parent') {
      result = await pool.query('SELECT * FROM rewards WHERE parent_id=$1 ORDER BY points_required', [req.user.id]);
    } else {
      result = await pool.query('SELECT * FROM rewards WHERE parent_id=$1 ORDER BY points_required', [req.user.parent_id]);
    }
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create reward (parent)
router.post('/', authenticateParent, async (req, res) => {
  const { name, description, points_required, icon } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO rewards (parent_id, name, description, points_required, icon) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [req.user.id, name, description, points_required, icon || '🎁']
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update reward (parent)
router.put('/:id', authenticateParent, async (req, res) => {
  const { name, description, points_required, icon } = req.body;
  try {
    const result = await pool.query(
      'UPDATE rewards SET name=$1, description=$2, points_required=$3, icon=$4 WHERE id=$5 AND parent_id=$6 RETURNING *',
      [name, description, points_required, icon, req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete reward (parent)
router.delete('/:id', authenticateParent, async (req, res) => {
  try {
    await pool.query('DELETE FROM rewards WHERE id=$1 AND parent_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Reward deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Kid redeems reward (creates pending redemption request)
router.post('/redeem', authenticateToken, async (req, res) => {
  const { reward_id } = req.body;
  const kid_id = req.user.id;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const kidResult = await client.query('SELECT * FROM kids WHERE id=$1', [kid_id]);
    const kid = kidResult.rows[0];
    const rewardResult = await client.query('SELECT * FROM rewards WHERE id=$1', [reward_id]);
    const reward = rewardResult.rows[0];
    if (!reward) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Reward not found' }); }
    if (kid.points < reward.points_required) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Not enough points' });
    }
    // Deduct points immediately but set status to pending (parent must approve)
    await client.query('UPDATE kids SET points = points - $1 WHERE id=$2', [reward.points_required, kid_id]);
    await client.query(
      'INSERT INTO point_history (kid_id, points, reason, type) VALUES ($1,$2,$3,$4)',
      [kid_id, -reward.points_required, `Redeemed: ${reward.name}`, 'redeem']
    );
    const redemption = await client.query(
      "INSERT INTO redeemed_rewards (kid_id, reward_id, status) VALUES ($1,$2,'pending') RETURNING *",
      [kid_id, reward_id]
    );
    await client.query('COMMIT');
    res.json({ message: 'Reward request sent to parent!', redemption: redemption.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Get redemption requests (parent view)
router.get('/redemptions', authenticateParent, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT rr.*, k.name as kid_name, k.avatar as kid_avatar, r.name as reward_name, r.icon as reward_icon, r.points_required
       FROM redeemed_rewards rr 
       JOIN kids k ON rr.kid_id=k.id 
       JOIN rewards r ON rr.reward_id=r.id 
       WHERE k.parent_id=$1 ORDER BY rr.redeemed_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get kid's own redemptions
router.get('/my-redemptions', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT rr.*, r.name as reward_name, r.icon as reward_icon
       FROM redeemed_rewards rr JOIN rewards r ON rr.reward_id=r.id 
       WHERE rr.kid_id=$1 ORDER BY rr.redeemed_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Parent approves redemption
router.put('/redemptions/:id/approve', authenticateParent, async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE redeemed_rewards SET status='approved', approved_at=NOW() 
       WHERE id=$1 RETURNING *`,
      [req.params.id]
    );
    res.json({ message: 'Reward approved!', redemption: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Parent rejects redemption (refund points)
router.put('/redemptions/:id/reject', authenticateParent, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const redemResult = await client.query(
      "UPDATE redeemed_rewards SET status='rejected' WHERE id=$1 RETURNING *",
      [req.params.id]
    );
    const redemption = redemResult.rows[0];
    const rewardResult = await client.query('SELECT * FROM rewards WHERE id=$1', [redemption.reward_id]);
    const reward = rewardResult.rows[0];
    // Refund points
    await client.query('UPDATE kids SET points = points + $1 WHERE id=$2', [reward.points_required, redemption.kid_id]);
    await client.query(
      "INSERT INTO point_history (kid_id, points, reason, type) VALUES ($1,$2,$3,'refund')",
      [redemption.kid_id, reward.points_required, `Refund: ${reward.name}`]
    );
    await client.query('COMMIT');
    res.json({ message: 'Reward rejected and points refunded' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
