import React from 'react';
import { getLevelInfo } from '../utils/levels';

// xp  = experience points (drives level — 20 XP per task/habit, 100 XP per level)
// pts = reward points (used to buy rewards — separate from XP)
export default function LevelBar({ xp = 0, pts = 0 }) {
  const lvl = getLevelInfo(xp);
  const nextLvlLabel = lvl.level < 50 ? `Level ${lvl.level + 1}` : 'Max Level!';
  const xpInLevel = xp % 100;

  return (
    <div className="level-bar-compact" style={{
      background: `linear-gradient(135deg, ${lvl.color}22, ${lvl.color}11)`,
      border: `2px solid ${lvl.color}44`,
      borderRadius: 18,
      padding: '12px 18px',
      marginBottom: 18,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      fontFamily: "'Baloo 2', cursive",
    }}>
      {/* Badge icon */}
      <div style={{
        fontSize: '2.4rem',
        background: lvl.bg,
        borderRadius: 14,
        width: 54, height: 54,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 3px 10px ${lvl.color}44`
      }}>
        {lvl.badge}
      </div>

      {/* Level info */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span style={{ fontWeight: 900, fontSize: '1rem', color: lvl.color }}>
            Level {lvl.level} — {lvl.label}
          </span>
          <span style={{ fontWeight: 800, color: lvl.color, fontSize: '0.88rem' }}>
            ⚡ {xpInLevel} / 100 XP
          </span>
        </div>

        {/* XP Progress bar */}
        <div style={{
          height: 12,
          background: `${lvl.color}22`,
          borderRadius: 10,
          overflow: 'hidden',
          position: 'relative'
        }}>
          <div style={{
            height: '100%',
            width: `${lvl.pct}%`,            background: `linear-gradient(90deg, ${lvl.color}, ${lvl.color}cc)`,
            borderRadius: 10,
            transition: 'width 1s ease',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute', top: 0, left: '-100%',
              width: '60%', height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
              animation: 'shine 2s infinite'
            }} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          {lvl.pct >= 100
            ? <span style={{ color: lvl.color, fontSize: '0.78rem', fontWeight: 800 }}>🎉 Max level reached!</span>
            : <span style={{ color: '#6B7280', fontSize: '0.78rem' }}>
                ⚡ {100 - xpInLevel} more XP to {nextLvlLabel}
                <span style={{ color: '#9CA3AF', marginLeft: 6, fontSize: '0.72rem' }}>(task/skill = +40 XP)</span>
              </span>
          }
          {pts > 0 && (
            <span style={{ color: '#FFB347', fontSize: '0.78rem', fontWeight: 800 }}>
              ⭐ {pts} reward pts
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
