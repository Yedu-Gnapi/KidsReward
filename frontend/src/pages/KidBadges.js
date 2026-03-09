import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import LevelBar from '../components/LevelBar';

// ── 50 ACHIEVEMENTS across 6 categories ──────────────────────────
const CATEGORIES = ['All', 'Tasks', 'Points', 'Habits', 'Levels', 'Social', 'Special'];

const ALL_BADGES = [
  // ── TASKS ──────────────────────────────────────────────────────
  { name: 'First Step',      icon: '👣', cat: 'Tasks',   color: '#43D39E', rarity: 'Common',    desc: 'Complete your very first task' },
  { name: 'Getting Started', icon: '🚀', cat: 'Tasks',   color: '#4FC3F7', rarity: 'Common',    desc: 'Complete 3 tasks' },
  { name: 'Task Hero',       icon: '🦸', cat: 'Tasks',   color: '#6C63FF', rarity: 'Common',    desc: 'Complete 5 tasks' },
  { name: 'Hard Worker',     icon: '⛏️',  cat: 'Tasks',   color: '#FFB347', rarity: 'Common',    desc: 'Complete 10 tasks' },
  { name: 'Super Star',      icon: '⭐',  cat: 'Tasks',   color: '#FF6584', rarity: 'Rare',      desc: 'Complete 20 tasks' },
  { name: 'Task Machine',    icon: '⚙️',  cat: 'Tasks',   color: '#AB7AE0', rarity: 'Rare',      desc: 'Complete 35 tasks' },
  { name: 'Mission Master',  icon: '🎯', cat: 'Tasks',   color: '#F44336', rarity: 'Epic',      desc: 'Complete 50 tasks' },
  { name: 'Century Club',    icon: '💯', cat: 'Tasks',   color: '#FF5722', rarity: 'Epic',      desc: 'Complete 100 tasks' },
  { name: 'Legend Worker',   icon: '🔱', cat: 'Tasks',   color: '#9C27B0', rarity: 'Legendary', desc: 'Complete 200 tasks' },
  { name: 'Unstoppable',     icon: '♾️',  cat: 'Tasks',   color: '#FFD700', rarity: 'Mythic',    desc: 'Complete 500 tasks' },

  // ── POINTS ─────────────────────────────────────────────────────
  { name: 'Point Collector', icon: '💎', cat: 'Points',  color: '#4FC3F7', rarity: 'Common',    desc: 'Earn your first 50 points' },
  { name: 'Point Master',    icon: '💰', cat: 'Points',  color: '#43D39E', rarity: 'Common',    desc: 'Earn 200 points total' },
  { name: 'Big Earner',      icon: '🤑', cat: 'Points',  color: '#FFB347', rarity: 'Rare',      desc: 'Earn 500 points total' },
  { name: 'Rich Kid',        icon: '💵', cat: 'Points',  color: '#FF6584', rarity: 'Rare',      desc: 'Earn 1,000 points total' },
  { name: 'Gold Rush',       icon: '🥇', cat: 'Points',  color: '#FFD700', rarity: 'Epic',      desc: 'Earn 2,500 points total' },
  { name: 'Point Legend',    icon: '🏦', cat: 'Points',  color: '#6C63FF', rarity: 'Epic',      desc: 'Earn 5,000 points total' },
  { name: 'Millionaire',     icon: '🤴', cat: 'Points',  color: '#9C27B0', rarity: 'Legendary', desc: 'Earn 10,000 points total' },
  { name: 'Point God',       icon: '👑', cat: 'Points',  color: '#FFD700', rarity: 'Mythic',    desc: 'Earn 50,000 points total' },

  // ── HABITS ─────────────────────────────────────────────────────
  { name: 'Habit Beginner',  icon: '🌱', cat: 'Habits',  color: '#43D39E', rarity: 'Common',    desc: 'Complete your first daily habit' },
  { name: 'Habit Builder',   icon: '🔨', cat: 'Habits',  color: '#4FC3F7', rarity: 'Common',    desc: 'Complete habits 3 days in a row' },
  { name: 'Habit Keeper',    icon: '📅', cat: 'Habits',  color: '#FFB347', rarity: 'Rare',      desc: 'Complete habits 7 days in a row' },
  { name: 'Habit Master',    icon: '💪', cat: 'Habits',  color: '#FF6584', rarity: 'Rare',      desc: 'Complete habits 14 days in a row' },
  { name: 'Habit Champion',  icon: '🎖️', cat: 'Habits',  color: '#6C63FF', rarity: 'Epic',      desc: 'Complete habits 30 days in a row' },
  { name: 'All Daily Done',  icon: '✅', cat: 'Habits',  color: '#43D39E', rarity: 'Common',    desc: 'Complete ALL habits in one day' },
  { name: 'Perfect Week',    icon: '📆', cat: 'Habits',  color: '#AB7AE0', rarity: 'Epic',      desc: 'Complete ALL habits every day for 7 days' },
  { name: 'Iron Routine',    icon: '🦾', cat: 'Habits',  color: '#F44336', rarity: 'Legendary', desc: 'Complete habits 60 days in a row' },

  // ── LEVELS ─────────────────────────────────────────────────────
  { name: 'Level Up!',       icon: '📈', cat: 'Levels',  color: '#43D39E', rarity: 'Common',    desc: 'Reach Level 2 — Explorer I' },
  { name: 'Adventurer',      icon: '⚔️',  cat: 'Levels',  color: '#FFB347', rarity: 'Common',    desc: 'Reach Level 11 — Adventurer I' },
  { name: 'Knight',          icon: '🛡️',  cat: 'Levels',  color: '#FF6584', rarity: 'Rare',      desc: 'Reach Level 16 — Knight I' },
  { name: 'Wizard Rank',     icon: '🧙', cat: 'Levels',  color: '#AB7AE0', rarity: 'Rare',      desc: 'Reach Level 21 — Wizard I' },
  { name: 'Dragon Rider',    icon: '🐉', cat: 'Levels',  color: '#F44336', rarity: 'Epic',      desc: 'Reach Level 26 — Dragon Rider I' },
  { name: 'Champion Title',  icon: '🏆', cat: 'Levels',  color: '#6C63FF', rarity: 'Epic',      desc: 'Reach Level 31 — Champion I' },
  { name: 'Legend Status',   icon: '🔥', cat: 'Levels',  color: '#FF5722', rarity: 'Legendary', desc: 'Reach Level 36 — Legend I' },
  { name: 'Mythic Being',    icon: '🦄', cat: 'Levels',  color: '#9C27B0', rarity: 'Legendary', desc: 'Reach Level 41 — Mythic I' },
  { name: 'Godlike',         icon: '⚡', cat: 'Levels',  color: '#FFD700', rarity: 'Mythic',    desc: 'Reach Level 46 — Godlike I' },
  { name: 'Supreme',         icon: '🌌', cat: 'Levels',  color: '#000080', rarity: 'Mythic',    desc: 'Reach Level 50 — Godlike V Supreme!' },

  // ── SOCIAL ─────────────────────────────────────────────────────
  { name: 'Speed Runner',    icon: '⚡', cat: 'Social',  color: '#FFB347', rarity: 'Common',    desc: 'Complete a task before its due date' },
  { name: 'Early Bird',      icon: '🐦', cat: 'Social',  color: '#4FC3F7', rarity: 'Common',    desc: 'Complete 5 tasks early' },
  { name: 'Proof Provider',  icon: '📸', cat: 'Social',  color: '#FF6584', rarity: 'Common',    desc: 'Upload proof photo for a task' },
  { name: 'Photo Fanatic',   icon: '📷', cat: 'Social',  color: '#6C63FF', rarity: 'Rare',      desc: 'Upload proof for 10 tasks' },
  { name: 'Redeemer',        icon: '🎁', cat: 'Social',  color: '#43D39E', rarity: 'Common',    desc: 'Redeem your first reward' },
  { name: 'Reward Hunter',   icon: '🏹', cat: 'Social',  color: '#AB7AE0', rarity: 'Rare',      desc: 'Redeem 5 rewards' },

  // ── SPECIAL ────────────────────────────────────────────────────
  { name: 'Night Owl',       icon: '🦉', cat: 'Special', color: '#9C27B0', rarity: 'Rare',      desc: 'Complete a task in the evening' },
  { name: 'Weekend Warrior', icon: '🎮', cat: 'Special', color: '#FF5722', rarity: 'Rare',      desc: 'Complete tasks on both Saturday and Sunday' },
  { name: 'Comeback Kid',    icon: '💫', cat: 'Special', color: '#4FC3F7', rarity: 'Epic',      desc: 'Return and complete a task after 7 days away' },
  { name: 'Overachiever',    icon: '🌠', cat: 'Special', color: '#FFD700', rarity: 'Epic',      desc: 'Earn double the points in a single day' },
  { name: 'All Rounder',     icon: '🎭', cat: 'Special', color: '#F44336', rarity: 'Legendary', desc: 'Earn badges in all 5 other categories' },
  { name: 'Ultimate Hero',   icon: '🦸‍♂️', cat: 'Special', color: '#FFD700', rarity: 'Mythic',   desc: 'Collect 40 or more achievements!' },
];

const RARITY_COLORS = {
  Common:    { bg: '#F3F4F6', text: '#6B7280', border: '#D1D5DB' },
  Rare:      { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' },
  Epic:      { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' },
  Legendary: { bg: '#FFF7ED', text: '#D97706', border: '#FDE68A' },
  Mythic:    { bg: 'linear-gradient(135deg, #FFD70022, #9C27B022)', text: '#9C27B0', border: '#E879F9' },
};

export default function KidBadges() {
  const { kid } = useAuth();
  const [badges, setBadges] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    if (!kid) return;
    Promise.all([
      api.get(`/kids/${kid.id}/badges`),
      api.get(`/kids/profile/${kid.id}`)
    ]).then(([bRes, pRes]) => {
      setBadges(bRes.data);
      setProfile(pRes.data);
    }).finally(() => setLoading(false));
  }, [kid]);

  const earnedNames = badges.map(b => b.badge_name);
  const earnedCount = earnedNames.filter(n => ALL_BADGES.find(b => b.name === n)).length;

  const filtered = activeTab === 'All' ? ALL_BADGES : ALL_BADGES.filter(b => b.cat === activeTab);
  const filteredEarned = filtered.filter(b => earnedNames.includes(b.name)).length;

  if (loading) return (
    <div className="app-layout"><Sidebar />
      <div className="main-content"><div className="loading"><div className="spinner" />Loading achievements...</div></div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ fontFamily: "'Baloo 2', cursive" }}>

        <LevelBar xp={profile?.xp || 0} pts={profile?.points || 0} />

        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">🏆 My Achievements</h1>
            <p className="page-subtitle">Collect all 50 badges by completing tasks, leveling up and more!</p>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #FFB347, #FF6584)', color: '#fff', padding: '12px 24px', borderRadius: 14, fontWeight: 900, fontSize: '1.1rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.6rem' }}>🏆 {earnedCount}</div>
            <div style={{ fontSize: '0.78rem', opacity: 0.9 }}>of {ALL_BADGES.length} earned</div>
          </div>
        </div>

        {/* Overall collection progress */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontWeight: 800, fontSize: '0.95rem' }}>
            <span>🎯 Collection Progress</span>
            <span style={{ color: '#FFB347' }}>{Math.round((earnedCount / ALL_BADGES.length) * 100)}%</span>
          </div>
          <div style={{ height: 16, background: '#F3F4F6', borderRadius: 10, overflow: 'hidden', marginBottom: 8 }}>
            <div style={{
              height: '100%', borderRadius: 10,
              background: 'linear-gradient(90deg, #43D39E, #4FC3F7, #FFB347, #FF6584, #9C27B0)',
              width: `${(earnedCount / ALL_BADGES.length) * 100}%`,
              transition: 'width 1.2s ease'
            }} />
          </div>
          {/* Rarity summary */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
            {['Common','Rare','Epic','Legendary','Mythic'].map(r => {
              const total = ALL_BADGES.filter(b => b.rarity === r).length;
              const got   = ALL_BADGES.filter(b => b.rarity === r && earnedNames.includes(b.name)).length;
              const rc    = RARITY_COLORS[r];
              return (
                <div key={r} style={{
                  background: rc.bg, color: rc.text, border: `1px solid ${rc.border}`,
                  borderRadius: 20, padding: '3px 12px', fontSize: '0.78rem', fontWeight: 800
                }}>
                  {r}: {got}/{total}
                </div>
              );
            })}
          </div>
        </div>

        {/* Earned showcase */}
        {earnedCount > 0 && (
          <div style={{
            background: 'linear-gradient(135deg, #6C63FF, #FF6584, #FFB347)',
            borderRadius: 20, padding: '20px 28px', marginBottom: 20,
            color: '#fff', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap'
          }}>
            <div style={{ textAlign: 'center', minWidth: 80 }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 900 }}>{earnedCount}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>Badges Earned!</div>
            </div>
            <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {badges.slice(0, 14).map(b => {
                const def = ALL_BADGES.find(x => x.name === b.badge_name);
                return (
                  <span key={b.id} title={b.badge_name} style={{ fontSize: '2rem', cursor: 'pointer' }}>
                    {def ? def.icon : b.badge_icon}
                  </span>
                );
              })}
              {badges.length > 14 && <span style={{ fontSize: '1rem', opacity: 0.8, alignSelf: 'center' }}>+{badges.length - 14} more</span>}
            </div>
          </div>
        )}

        {/* Category filter tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {CATEGORIES.map(cat => {
            const total   = cat === 'All' ? ALL_BADGES.length : ALL_BADGES.filter(b => b.cat === cat).length;
            const gotCat  = cat === 'All' ? earnedCount : ALL_BADGES.filter(b => b.cat === cat && earnedNames.includes(b.name)).length;
            const isActive = activeTab === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                style={{
                  padding: '8px 18px', borderRadius: 24, border: 'none', cursor: 'pointer',
                  fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: '0.85rem',
                  background: isActive ? '#6C63FF' : '#F3F4F6',
                  color: isActive ? '#fff' : '#6B7280',
                  boxShadow: isActive ? '0 4px 14px rgba(108,99,255,0.4)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {cat} <span style={{ opacity: 0.8, fontSize: '0.75rem' }}>({gotCat}/{total})</span>
              </button>
            );
          })}
        </div>

        {/* Badges grid */}
        <div className="grid-3">
          {filtered.map(b => {
            const earned     = earnedNames.includes(b.name);
            const earnedData = badges.find(e => e.badge_name === b.name);
            const rc         = RARITY_COLORS[b.rarity];
            const isSelected = selected === b.name;

            return (
              <div
                key={b.name}
                onClick={() => setSelected(isSelected ? null : b.name)}
                style={{
                  background: earned
                    ? `linear-gradient(135deg, ${b.color}18, ${b.color}06)`
                    : '#F9FAFB',
                  borderRadius: 20, padding: '22px 18px', textAlign: 'center',
                  border: earned ? `2px solid ${b.color}55` : '2px solid #E5E7EB',
                  filter: earned ? 'none' : 'grayscale(70%)',
                  opacity: earned ? 1 : 0.5,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                  boxShadow: isSelected ? `0 10px 36px ${b.color}44` : earned ? `0 3px 14px ${b.color}22` : 'none',
                  position: 'relative',
                }}
              >
                {/* Rarity label */}
                <div style={{
                  position: 'absolute', top: 10, left: 10,
                  background: rc.bg, color: rc.text,
                  border: `1px solid ${rc.border}`,
                  borderRadius: 20, padding: '1px 8px', fontSize: '0.65rem', fontWeight: 900
                }}>
                  {b.rarity}
                </div>

                {/* Earned tag */}
                {earned && (
                  <div style={{
                    position: 'absolute', top: 10, right: 10,
                    background: b.color, color: '#fff',
                    borderRadius: 20, padding: '2px 8px', fontSize: '0.68rem', fontWeight: 900
                  }}>✅ Got it!</div>
                )}

                {/* Icon */}
                <div style={{
                  fontSize: '3.2rem', marginTop: 10, marginBottom: 10,
                  filter: earned ? 'drop-shadow(0 4px 10px ' + b.color + '66)' : 'none',
                  animation: earned && isSelected ? 'badgeBounce 0.5s infinite alternate' : 'none',
                }}>
                  {b.icon}
                </div>

                <div style={{ fontWeight: 900, fontSize: '0.95rem', marginBottom: 5, color: earned ? b.color : '#9CA3AF' }}>
                  {b.name}
                </div>
                <div style={{ color: '#6B7280', fontSize: '0.78rem', lineHeight: 1.4 }}>{b.desc}</div>

                {/* Category chip */}
                <div style={{
                  display: 'inline-block', marginTop: 8,
                  background: earned ? b.color + '22' : '#F3F4F6',
                  color: earned ? b.color : '#9CA3AF',
                  borderRadius: 20, padding: '2px 10px', fontSize: '0.72rem', fontWeight: 800
                }}>
                  {b.cat}
                </div>

                {/* Earned date */}
                {earned && earnedData && (
                  <div style={{ color: b.color, fontSize: '0.75rem', marginTop: 8, fontWeight: 800 }}>
                    🗓️ {new Date(earnedData.earned_at).toLocaleDateString()}
                  </div>
                )}
                {!earned && (
                  <div style={{ color: '#9CA3AF', fontSize: '0.72rem', marginTop: 8 }}>🔒 Not yet earned</div>
                )}
              </div>
            );
          })}
        </div>

        <style>{`
          @keyframes badgeBounce {
            from { transform: translateY(0) scale(1); }
            to   { transform: translateY(-8px) scale(1.1); }
          }
        `}</style>
      </div>
    </div>
  );
}
