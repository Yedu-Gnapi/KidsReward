import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import LevelBar from '../components/LevelBar';

export default function KidHabits() {
  const { kid } = useAuth();
  const [habits, setHabits] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [completing, setCompleting] = useState(null);

  const load = async () => {
    try {
      const [habRes, profRes] = await Promise.all([
        api.get(`/habits/kid/${kid.id}`),
        api.get(`/kids/profile/${kid.id}`)
      ]);
      setHabits(habRes.data);
      setProfile(profRes.data);
    } catch (e) {} finally { setLoading(false); }
  };
  useEffect(() => { if (kid) load(); }, [kid]);

  const handleComplete = async (habitId) => {
    setCompleting(habitId);
    try {
      const r = await api.post(`/habits/${habitId}/complete`);
      setMsg(`🎉 Great job! You earned ⭐ ${r.data.points_earned} points!`);
      load();
    } catch (e) {
      setMsg(e.response?.data?.error || 'Already done today or error!');
    } finally { setCompleting(null); }
  };

  const catColors = { Education: '#EEF2FF', Health: '#EDFDF8', Hygiene: '#FFF0F3', Discipline: '#FFF7ED', Exercise: '#F0FDF4', General: '#F5F3FF' };
  const doneToday = habits.filter(h => h.completed_today).length;
  const total = habits.length;

  if (loading) return (
    <div className="app-layout"><Sidebar />
      <div className="main-content"><div className="loading"><div className="spinner" />Loading habits...</div></div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ fontFamily: "'Baloo 2', cursive" }}>

        {/* Level progress bar */}
        <LevelBar xp={profile?.xp || 0} pts={profile?.points || 0} />

        <div className="page-header">
          <div>
            <h1 className="page-title">🌟 My Daily Skills</h1>
            <p className="page-subtitle">Complete daily habits to earn bonus points!</p>
          </div>
          <div style={{
            background: doneToday === total && total > 0 ? 'var(--accent)' : 'var(--purple-light)',
            color: doneToday === total && total > 0 ? '#fff' : 'var(--primary)',
            padding: '10px 20px', borderRadius: 12, fontWeight: 800
          }}>
            ✅ {doneToday} / {total} done today
          </div>
        </div>

        {msg && <div className="alert alert-success" onClick={() => setMsg('')}>{msg} <span style={{ float: 'right', cursor: 'pointer' }}>✕</span></div>}

        {total > 0 && (
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontWeight: 700 }}>
              <span>Today's Progress 🎯</span>
              <span>{Math.round((doneToday / total) * 100)}%</span>
            </div>
            <div className="progress-bar" style={{ height: 14 }}>
              <div className="progress-fill" style={{ width: `${(doneToday / total) * 100}%` }} />
            </div>
            {doneToday === total && <div style={{ color: 'var(--accent)', fontWeight: 800, marginTop: 10, textAlign: 'center' }}>🎉 Amazing! All habits done today!</div>}
          </div>
        )}

        {habits.length === 0 ? (
          <div className="card"><div className="empty-state">
            <span className="emoji">🌟</span>
            <h3>No habits assigned</h3>
            <p>Ask Mom or Dad to assign daily habits!</p>
          </div></div>
        ) : (
          habits.map(habit => (
            <div key={habit.id} className={`habit-card ${habit.completed_today ? 'completed' : ''}`}>
              <div className="habit-icon">{habit.icon}</div>
              <div className="habit-info">
                <div className="habit-title">{habit.title}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  <span style={{ background: catColors[habit.category] || '#F5F3FF', padding: '2px 8px', borderRadius: 10, fontSize: '0.75rem', fontWeight: 700 }}>{habit.category}</span>
                  <span className="habit-points">⭐ +{habit.points} pts</span>
                </div>
              </div>
              {habit.completed_today ? (
                <div style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.5rem' }}>✅</div>
              ) : (
                <button
                  className="btn btn-success btn-sm"
                  style={{ fontFamily: "'Baloo 2', cursive" }}
                  onClick={() => handleComplete(habit.id)}
                  disabled={completing === habit.id}>
                  {completing === habit.id ? '⏳' : '✅ Done!'}
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
