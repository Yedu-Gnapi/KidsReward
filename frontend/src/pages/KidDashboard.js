import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import LevelBar from '../components/LevelBar';
import { LEVEL_TIERS, getLevelInfo } from '../utils/levels';

export default function KidDashboard() {
  const { kid } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [badges, setBadges] = useState([]);
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!kid) return;
    const load = async () => {
      try {
        const [profileRes, tasksRes, badgesRes, pointsRes] = await Promise.all([
          api.get(`/kids/profile/${kid.id}`),
          api.get(`/tasks/kid/${kid.id}`),
          api.get(`/kids/${kid.id}/badges`),
          api.get(`/kids/${kid.id}/points`)
        ]);
        setProfile(profileRes.data);
        setTasks(tasksRes.data);
        setBadges(badgesRes.data);
        setPoints(pointsRes.data.slice(0, 5));
      } catch (e) {} finally { setLoading(false); }
    };
    load();
  }, [kid]);

  if (loading) return (
    <div className="app-layout"><Sidebar />
      <div className="main-content"><div className="loading"><div className="spinner" />Loading your space...</div></div>
    </div>
  );

  const p = profile || kid;
  const xp  = p?.xp || 0;
  const pts = p?.points || 0;
  const lvl = getLevelInfo(xp);
  const pending   = tasks.filter(t => t.status === 'pending').length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const awaiting  = tasks.filter(t => t.status === 'awaiting_approval').length;

  // Which tier is the kid in right now (0-9)
  const currentTierIdx = Math.floor((lvl.level - 1) / 5);

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ fontFamily: "'Baloo 2', cursive" }}>

        {/* Welcome banner — fully responsive */}
        <div style={{
          background: `linear-gradient(135deg, ${lvl.color} 0%, #FF6584 60%, #FFB347 100%)`,
          borderRadius: 20, padding: '20px', color: '#fff',
          marginBottom: 18, position: 'relative', overflow: 'hidden'
        }}>
          {/* Background avatar watermark */}
          <div style={{ position: 'absolute', right: 10, top: -10, fontSize: '6rem', opacity: 0.1, pointerEvents: 'none' }}>
            {p?.avatar}
          </div>

          {/* Top row: avatar + name + points box */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14, flexWrap: 'nowrap' }}>
            {/* Avatar */}
            <div style={{ fontSize: '3.2rem', lineHeight: 1, flexShrink: 0, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.2))' }}>
              {p?.avatar || '🦄'}
            </div>

            {/* Name + level */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ color: '#fff', fontSize: 'clamp(1.1rem, 5vw, 1.8rem)', marginBottom: 2, lineHeight: 1.2 }}>
                Hi, {p?.name || kid?.name}! 👋
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.78rem', marginBottom: 4 }}>
                Parent: {kid.parent_name}
              </p>
              <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>
                {lvl.badge} Lv {lvl.level} — {lvl.label}
              </div>
            </div>

            {/* Points pill */}
            <div style={{
              textAlign: 'center', background: 'rgba(255,255,255,0.22)',
              borderRadius: 14, padding: '10px 14px', flexShrink: 0
            }}>
              <div style={{ fontSize: 'clamp(1.2rem, 4vw, 2rem)', fontWeight: 900, lineHeight: 1 }}>⭐ {pts}</div>
              <div style={{ fontSize: '0.65rem', opacity: 0.85, marginTop: 2 }}>Reward Pts</div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, marginTop: 4 }}>⚡ {xp} XP</div>
            </div>
          </div>

          {/* XP progress bar — full width below */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: '0.75rem', opacity: 0.9 }}>
              <span>XP to Level {lvl.level + 1}</span>
              <span>⚡ {xp % 100} / 100 XP</span>
            </div>
            <div style={{ height: 10, background: 'rgba(255,255,255,0.25)', borderRadius: 10 }}>
              <div style={{ height: '100%', background: '#FFB347', borderRadius: 10, width: `${lvl.pct}%`, transition: 'width 1s ease' }} />
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid-4" style={{ marginBottom: 24 }}>
          {[
            { label: 'My Missions', value: tasks.length,  icon: '📋', bg: '#EEF2FF', color: '#6C63FF' },
            { label: 'Pending',     value: pending,        icon: '⏳', bg: '#FFF7ED', color: '#FFB347' },
            { label: 'Waiting',     value: awaiting,       icon: '🔔', bg: '#FFF0F3', color: '#FF6584' },
            { label: 'Completed',   value: completed,      icon: '✅', bg: '#EDFDF8', color: '#43D39E' },
          ].map((s, i) => (
            <div key={i} className="stat-card" style={{ background: s.bg }}>
              <div style={{ fontSize: '2rem' }}>{s.icon}</div>
              <div className="stat-info">
                <div className="value" style={{ color: s.color }}>{s.value}</div>
                <div className="label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── 10-TIER LEVEL JOURNEY ── */}
        <div className="card" style={{ marginBottom: 24, overflowX: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--primary)', margin: 0 }}>🗺️ Your Level Journey</h3>
            <div style={{ fontSize: '0.82rem', color: '#6B7280' }}>Level {lvl.level} of 50</div>
          </div>

          {/* Tier nodes on a path */}
          <div style={{ position: 'relative', minWidth: 600 }}>
            {/* Path line */}
            <div style={{
              position: 'absolute', top: 36, left: 40, right: 40, height: 8,
              background: '#E5E7EB', borderRadius: 10, zIndex: 0
            }}>
              {/* Completed portion */}
              <div style={{
                height: '100%', borderRadius: 10,
                background: `linear-gradient(90deg, #43D39E, #4FC3F7, #FFB347, #FF6584, #9C27B0, #FFD700)`,
                width: `${Math.min(100, (currentTierIdx / 9) * 100 + (((lvl.level - 1) % 5) / 5) * (100 / 9))}%`,
                transition: 'width 1.5s ease'
              }} />
            </div>

            {/* Tier nodes */}
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
              {LEVEL_TIERS.map((tier, i) => {
                const tierStartLevel = i * 5 + 1;
                const isReached   = lvl.level > tierStartLevel + 4; // completed whole tier
                const isCurrent   = i === currentTierIdx;
                const isLocked    = i > currentTierIdx;
                const subLevel    = isCurrent ? ((lvl.level - 1) % 5) + 1 : 0; // 1–5 within tier

                return (
                  <div key={tier.tierName} style={{ textAlign: 'center', flex: 1 }}>
                    {/* Node */}
                    <div style={{
                      width: isCurrent ? 76 : 58,
                      height: isCurrent ? 76 : 58,
                      borderRadius: '50%',
                      background: isLocked
                        ? '#F3F4F6'
                        : `linear-gradient(135deg, ${tier.color}, ${tier.color}bb)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: isCurrent ? '2.2rem' : '1.6rem',
                      margin: '0 auto 6px',
                      boxShadow: isCurrent ? `0 6px 24px ${tier.color}66` : isReached ? `0 3px 10px ${tier.color}33` : 'none',
                      border: isCurrent ? `3px solid ${tier.color}` : isReached ? `2px solid ${tier.color}88` : '2px solid #D1D5DB',
                      transition: 'all 0.3s',
                      animation: isCurrent ? 'nodePulse 2s infinite' : 'none',
                      position: 'relative',
                    }}>
                      {isLocked ? '🔒' : tier.badge}

                      {/* YOU tag */}
                      {isCurrent && (
                        <div style={{
                          position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)',
                          background: '#FFB347', color: '#fff', fontSize: '0.58rem',
                          fontWeight: 900, padding: '2px 6px', borderRadius: 8, whiteSpace: 'nowrap',
                          boxShadow: '0 2px 8px #FFB34788'
                        }}>YOU!</div>
                      )}

                      {/* Completed tick */}
                      {isReached && (
                        <div style={{
                          position: 'absolute', bottom: -4, right: -4,
                          background: '#43D39E', color: '#fff',
                          width: 18, height: 18, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.65rem', fontWeight: 900
                        }}>✓</div>
                      )}
                    </div>

                    {/* Sub-level pips (5 dots per tier) */}
                    {isCurrent && (
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 3, marginBottom: 4 }}>
                        {[1,2,3,4,5].map(s => (
                          <div key={s} style={{
                            width: 8, height: 8, borderRadius: '50%',
                            background: s <= subLevel ? tier.color : '#E5E7EB',
                            transition: 'background 0.3s'
                          }} />
                        ))}
                      </div>
                    )}
                    {isReached && (
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 2, marginBottom: 4 }}>
                        {[1,2,3,4,5].map(s => (
                          <div key={s} style={{ width: 6, height: 6, borderRadius: '50%', background: tier.color }} />
                        ))}
                      </div>
                    )}

                    <div style={{ fontSize: '0.68rem', fontWeight: 900, color: isLocked ? '#9CA3AF' : tier.color }}>
                      Lv {tierStartLevel}–{tierStartLevel + 4}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: isLocked ? '#9CA3AF' : '#6B7280', fontWeight: 700 }}>
                      {tier.tierName}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Progress to next level (fine detail) */}
          <div style={{ background: '#F9FAFB', borderRadius: 12, padding: '12px 16px', marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 800, marginBottom: 6, color: lvl.color }}>
              <span>{lvl.badge} {lvl.label}</span>
              <span>⚡ {100 - (xp % 100)} XP to Level {lvl.level + 1}!</span>
            </div>
            <div style={{ height: 10, background: '#E5E7EB', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 10,
                background: `linear-gradient(90deg, ${lvl.color}, ${lvl.color}88)`,
                width: `${lvl.pct}%`, transition: 'width 1.2s ease'
              }} />
            </div>
          </div>
        </div>

        {/* Tasks + Badges */}
        <div className="grid-2">
          <div className="card">
            <div className="section-header">
              <h3 className="section-title">📋 My Missions</h3>
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/kid-tasks')}>See All</button>
            </div>
            {tasks.slice(0, 4).length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}><span className="emoji">🎉</span><p>No tasks yet!</p></div>
            ) : tasks.slice(0, 4).map(t => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{t.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>⭐ {t.points} pts</div>
                </div>
                <span className={`badge ${t.status === 'completed' ? 'badge-completed' : t.status === 'awaiting_approval' ? 'badge-awaiting' : 'badge-pending'}`}>
                  {t.status === 'completed' ? '✅' : t.status === 'awaiting_approval' ? '🔔' : '⏳'}
                </span>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="section-header">
              <h3 className="section-title">🏆 Achievements</h3>
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/kid-badges')}>See All</button>
            </div>
            {badges.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>
                <span className="emoji">🏆</span><p>Complete tasks to earn badges!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {badges.slice(0, 8).map(b => (
                  <div key={b.id} title={b.badge_name} style={{ textAlign: 'center', background: 'var(--purple-light)', borderRadius: 12, padding: '10px 14px', minWidth: 66 }}>
                    <div style={{ fontSize: '1.8rem' }}>{b.badge_icon}</div>
                    <div style={{ fontSize: '0.66rem', fontWeight: 700, marginTop: 4, color: 'var(--primary)' }}>{b.badge_name}</div>
                  </div>
                ))}
                {badges.length > 8 && (
                  <div style={{ textAlign: 'center', background: '#F3F4F6', borderRadius: 12, padding: '10px 14px', minWidth: 66, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 800, color: '#9CA3AF' }}>
                    +{badges.length - 8}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {points.length > 0 && (
          <div className="card" style={{ marginTop: 20 }}>
            <h3 className="section-title" style={{ marginBottom: 12 }}>💰 Recent Points</h3>
            {points.map(pt => (
              <div key={pt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.9rem' }}>{pt.reason}</div>
                <div style={{ fontWeight: 900, color: pt.points > 0 ? 'var(--accent)' : 'var(--secondary)' }}>
                  {pt.points > 0 ? '+' : ''}{pt.points} ⭐
                </div>
              </div>
            ))}
          </div>
        )}

        <style>{`
          @keyframes nodePulse {
            0%,100% { transform: scale(1); }
            50% { transform: scale(1.08); }
          }
        `}</style>
      </div>
    </div>
  );
}
