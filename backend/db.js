const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.POSTGRES_USER || 'postgres',
  host: process.env.POSTGRES_SERVER || 'localhost',
  database: process.env.POSTGRES_DB || 'kids_reward',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  port: parseInt(process.env.POSTGRES_PORT) || 5432,
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'parent',
        face_descriptor TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
      ALTER TABLE users ADD COLUMN IF NOT EXISTS face_descriptor TEXT DEFAULT NULL;

      CREATE TABLE IF NOT EXISTS kids (
        id SERIAL PRIMARY KEY,
        parent_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        age INTEGER,
        avatar VARCHAR(255) DEFAULT '🦄',
        points INTEGER DEFAULT 0,
        xp INTEGER DEFAULT 0,
        discipline_score INTEGER DEFAULT 100,
        level INTEGER DEFAULT 1,
        qr_token VARCHAR(255) UNIQUE,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        kid_id INTEGER REFERENCES kids(id) ON DELETE CASCADE,
        parent_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        points INTEGER DEFAULT 10,
        status VARCHAR(30) DEFAULT 'pending',
        due_date DATE,
        proof_image VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW(),
        completed_at TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS rewards (
        id SERIAL PRIMARY KEY,
        parent_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        description TEXT,
        points_required INTEGER NOT NULL,
        icon VARCHAR(10) DEFAULT '🎁',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS redeemed_rewards (
        id SERIAL PRIMARY KEY,
        kid_id INTEGER REFERENCES kids(id) ON DELETE CASCADE,
        reward_id INTEGER REFERENCES rewards(id) ON DELETE CASCADE,
        status VARCHAR(30) DEFAULT 'pending',
        redeemed_at TIMESTAMP DEFAULT NOW(),
        approved_at TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS habits (
        id SERIAL PRIMARY KEY,
        kid_id INTEGER REFERENCES kids(id) ON DELETE CASCADE,
        parent_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(200) NOT NULL,
        icon VARCHAR(10) DEFAULT '⭐',
        category VARCHAR(50) DEFAULT 'general',
        points INTEGER DEFAULT 5,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS habit_logs (
        id SERIAL PRIMARY KEY,
        habit_id INTEGER REFERENCES habits(id) ON DELETE CASCADE,
        kid_id INTEGER REFERENCES kids(id) ON DELETE CASCADE,
        completed_date DATE DEFAULT CURRENT_DATE,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(habit_id, completed_date)
      );

      CREATE TABLE IF NOT EXISTS badges (
        id SERIAL PRIMARY KEY,
        kid_id INTEGER REFERENCES kids(id) ON DELETE CASCADE,
        badge_name VARCHAR(100) NOT NULL,
        badge_icon VARCHAR(10) DEFAULT '🏆',
        earned_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS point_history (
        id SERIAL PRIMARY KEY,
        kid_id INTEGER REFERENCES kids(id) ON DELETE CASCADE,
        points INTEGER NOT NULL,
        reason VARCHAR(255),
        type VARCHAR(20) DEFAULT 'earn',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    // Add xp column if it doesn't exist (migration for existing DBs)
    await client.query(`ALTER TABLE kids ADD COLUMN IF NOT EXISTS xp INTEGER DEFAULT 0;`);
    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Database init error:', err.message);
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
