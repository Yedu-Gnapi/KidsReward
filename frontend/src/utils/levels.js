// ── 50-Level System ────────────────────────────────────────────────
// 10 tiers × 5 levels each. Points scale uses a smooth curve so
// early levels are fast (keeps kids motivated) and late levels
// take real dedication.

export const LEVEL_TIERS = [
  { tierName: 'Seedling',    color: '#43D39E', bg: '#EDFDF8', badge: '🌱', levels: [1,2,3,4,5]     },
  { tierName: 'Explorer',    color: '#4FC3F7', bg: '#E0F7FA', badge: '🧭', levels: [6,7,8,9,10]    },
  { tierName: 'Adventurer',  color: '#FFB347', bg: '#FFF7ED', badge: '⚔️',  levels: [11,12,13,14,15] },
  { tierName: 'Knight',      color: '#FF6584', bg: '#FFF0F3', badge: '🛡️',  levels: [16,17,18,19,20] },
  { tierName: 'Wizard',      color: '#AB7AE0', bg: '#F3E5F5', badge: '🧙',  levels: [21,22,23,24,25] },
  { tierName: 'Dragon Rider',color: '#F44336', bg: '#FFEBEE', badge: '🐉',  levels: [26,27,28,29,30] },
  { tierName: 'Champion',    color: '#6C63FF', bg: '#EEF2FF', badge: '🏆',  levels: [31,32,33,34,35] },
  { tierName: 'Legend',      color: '#FF5722', bg: '#FBE9E7', badge: '🔥',  levels: [36,37,38,39,40] },
  { tierName: 'Mythic',      color: '#9C27B0', bg: '#F3E5F5', badge: '🦄',  levels: [41,42,43,44,45] },
  { tierName: 'Godlike',     color: '#FFD700', bg: '#FFFDE7', badge: '👑',  levels: [46,47,48,49,50] },
];

const ROMAN = ['I','II','III','IV','V'];

// Points per level — gentle curve early, steeper later
// Level 1 = 0 pts  |  Level 10 = ~300 pts  |  Level 25 = ~1 800 pts
// Level 40 = ~8 000 pts  |  Level 50 = ~18 000 pts (approx)
function buildLevels() {
  const rows = [];
  let cumulative = 0;
  for (let i = 1; i <= 50; i++) {
    const tierIdx  = Math.floor((i - 1) / 5);
    const subIdx   = (i - 1) % 5;
    const tier     = LEVEL_TIERS[tierIdx];
    const minPts   = cumulative;

    rows.push({
      level:    i,
      min:      minPts,
      label:    i === 50 ? 'Godlike V — Supreme' : `${tier.tierName} ${ROMAN[subIdx]}`,
      badge:    i === 50 ? '👑' : tier.badge,
      color:    tier.color,
      bg:       tier.bg,
      tierName: tier.tierName,
    });

    // Each level costs exactly 100 points
    if (i < 50) {
      cumulative += 100;
    }
  }
  return rows;
}

export const LEVELS = buildLevels();

export function getLevelInfo(xp = 0) {
  const pts = xp || 0;
  let found = LEVELS[0];
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (pts >= LEVELS[i].min) { found = LEVELS[i]; break; }
  }
  const next = found.level === 50 ? found.min + 100 : found.min + 100;
  // pct = how far through the current level (0–100), each level is exactly 100 XP
  const pct = found.level === 50
    ? 100
    : Math.min(100, pts - found.min); // pts - found.min = XP within this level (0-99)
  return { ...found, next, pct, pts };
}

export function getTier(level) {
  return LEVEL_TIERS[Math.min(Math.floor((level - 1) / 5), LEVEL_TIERS.length - 1)];
}
