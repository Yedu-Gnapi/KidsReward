import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getLevelInfo } from '../utils/levels';
import api from '../utils/api';

const parentNav = [
  { path: '/dashboard',  icon: '🏠', label: 'Dashboard' },
  { path: '/kids',       icon: '👨‍👧‍👦', label: 'My Kids' },
  { path: '/tasks',      icon: '✅', label: 'Tasks' },
  { path: '/rewards',    icon: '🎁', label: 'Rewards' },
  { path: '/habits',     icon: '🌟', label: 'Habits' },
  { path: '/approvals',  icon: '✔️', label: 'Approvals' },
  { path: '/progress',   icon: '📊', label: 'Progress' },
];

const kidNav = [
  { path: '/kid-dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/kid-tasks',     icon: '✅', label: 'Missions' },
  { path: '/kid-rewards',   icon: '🎁', label: 'Rewards' },
  { path: '/kid-habits',    icon: '🌟', label: 'Skills' },
  { path: '/kid-badges',    icon: '🏆', label: 'Badges' },
];

export default function Sidebar() {
  const { user, kid, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isKid = !!kid;
  const [kidXp, setKidXp]   = useState(0);
  const [kidPts, setKidPts] = useState(0);
  const [open, setOpen]     = useState(false);

  useEffect(() => {
    if (!kid) return;
    api.get(`/kids/profile/${kid.id}`)
      .then(r => { setKidXp(r.data?.xp || 0); setKidPts(r.data?.points || 0); })
      .catch(() => {});
  }, [kid, location.pathname]);

  // Close sidebar on route change (mobile)
  useEffect(() => { setOpen(false); }, [location.pathname]);

  // Close on Escape key
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, []);

  const lvl = getLevelInfo(kidXp);
  const handleLogout = () => { logout(); navigate('/login'); };

  const navList = isKid ? kidNav : parentNav;

  return (
    <>
      {/* ── Hamburger button (mobile) ── */}
      <button className="hamburger" onClick={() => setOpen(o => !o)} aria-label="Menu">
        {open ? '✕' : '☰'}
      </button>

      {/* ── Overlay (mobile) ── */}
      <div
        className={`sidebar-overlay ${open ? 'active' : ''}`}
        onClick={() => setOpen(false)}
      />

      {/* ── Sidebar ── */}
      <div className={`sidebar ${open ? 'open' : ''}`}
        style={{ fontFamily: isKid ? "'Baloo 2', cursive" : undefined }}>

        {/* Logo / Level badge */}
        <div className="sidebar-logo">
          {isKid ? (
            <>
              <div style={{
                width: 68, height: 68, borderRadius: '50%',
                background: `linear-gradient(135deg, ${lvl.color}, ${lvl.color}99)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2.4rem', margin: '0 auto 8px',
                boxShadow: `0 4px 20px ${lvl.color}66`,
                border: '3px solid rgba(255,255,255,0.4)',
                animation: 'pulse 2s infinite',
              }}>
                {lvl.badge}
              </div>
              <div style={{ color: '#fff', fontWeight: 900, fontSize: '1.05rem' }}>KidsReward</div>
              <div style={{
                background: `${lvl.color}99`, color: '#fff',
                borderRadius: 20, padding: '3px 12px',
                fontSize: '0.72rem', fontWeight: 800, display: 'inline-block', marginTop: 4,
              }}>
                Lv {lvl.level} · {lvl.label}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: '2.2rem', marginBottom: 4 }}>⭐</div>
              <h2>KidsReward</h2>
              <p>Parent Portal 👨‍👧</p>
            </>
          )}
        </div>

        {/* Nav items */}
        <nav className="sidebar-nav">
          {navList.map(item => (
            <div
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="icon">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        {/* Kid XP mini-bar */}
        {isKid && (
          <div style={{ padding: '0 16px 10px' }}>
            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.75)', marginBottom: 5, fontWeight: 700 }}>
              ⚡ {kidXp % 100}/100 XP · ⭐ {kidPts} pts
            </div>
            <div style={{ height: 5, background: 'rgba(255,255,255,0.2)', borderRadius: 10 }}>
              <div style={{
                height: '100%', borderRadius: 10,
                width: `${kidXp % 100}%`,
                background: 'linear-gradient(90deg, #FFB347, #FF6584)',
                transition: 'width 0.8s ease'
              }} />
            </div>
          </div>
        )}

        {/* Footer / logout */}
        <div className="sidebar-footer">
          <div className="user-badge" onClick={handleLogout} title="Click to logout">
            <span className="avatar" style={{ fontSize: isKid ? '1.7rem' : '1.4rem' }}>
              {isKid ? kid?.avatar || '🦄' : '👨'}
            </span>
            <div>
              <div className="name">{isKid ? kid?.name : user?.name}</div>
              <div className="role">{isKid ? '🚪 Tap to exit' : '🚪 Logout'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile bottom nav (kids only on phone) ── */}
      {isKid && (
        <nav className="mobile-bottom-nav">
          {kidNav.map(item => (
            <button
              key={item.path}
              className={`mob-nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="mob-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      )}

      <style>{`
        @keyframes pulse {
          0%,100% { box-shadow: 0 4px 20px ${lvl.color}66; }
          50%      { box-shadow: 0 6px 28px ${lvl.color}99; transform: scale(1.04); }
        }
      `}</style>
    </>
  );
}
