import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

const HABIT_ICONS = ['📚', '🏃', '🧹', '🦷', '💧', '🛏️', '✏️', '🎨', '🍎', '😴', '🧘', '🎯'];
const CATEGORIES = ['Education', 'Health', 'Hygiene', 'Discipline', 'Exercise', 'General'];

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [kids, setKids] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ kid_id: '', title: '', icon: '📚', category: 'General', points: 5 });
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const k = await api.get('/kids');
      setKids(k.data);
      if (k.data.length > 0) {
        const allHabits = await Promise.all(k.data.map(kid => api.get(`/habits/kid/${kid.id}`)));
        setHabits(allHabits.flatMap((r, i) => r.data.map(h => ({ ...h, kid_name: k.data[i].name, kid_avatar: k.data[i].avatar }))));
      }
    } catch (e) {}
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/habits', form);
      setMsg('Habit created!'); setShowModal(false); setForm({ kid_id: '', title: '', icon: '📚', category: 'General', points: 5 });
      load();
    } catch (err) { setMsg(err.response?.data?.error || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this habit?')) return;
    await api.delete(`/habits/${id}`); load();
  };

  const catColor = { Education:'#EEF2FF', Health:'#EDFDF8', Hygiene:'#FFF0F3', Discipline:'#FFF7ED', Exercise:'#F0FDF4', General:'#F5F3FF' };
  const catText = { Education:'#6C63FF', Health:'#43D39E', Hygiene:'#FF6584', Discipline:'#FFB347', Exercise:'#22C55E', General:'#8B5CF6' };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">🌟 Daily Habits</h1>
            <p className="page-subtitle">Track daily habits to build discipline</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>➕ Add Habit</button>
        </div>

        {msg && <div className="alert alert-success">{msg}</div>}

        {habits.length === 0 ? (
          <div className="card"><div className="empty-state">
            <span className="emoji">🌟</span>
            <h3>No habits yet</h3>
            <p>Create daily habits to build good routines!</p>
            <button className="btn btn-primary" style={{marginTop:16}} onClick={() => setShowModal(true)}>➕ Add First Habit</button>
          </div></div>
        ) : (
          <div className="grid-2">
            {habits.map(h => (
              <div key={h.id} className="habit-card">
                <div className="habit-icon">{h.icon}</div>
                <div className="habit-info">
                  <div className="habit-title">{h.title}</div>
                  <div style={{display:'flex', gap:6, marginTop:4, alignItems:'center'}}>
                    <span style={{background: catColor[h.category] || '#F5F3FF', color: catText[h.category] || '#8B5CF6', padding:'2px 8px', borderRadius:10, fontSize:'0.75rem', fontWeight:700}}>{h.category}</span>
                    <span className="habit-points">⭐ +{h.points} pts/day</span>
                  </div>
                  <div style={{fontSize:'0.8rem', color:'var(--text-light)', marginTop:4}}>For: {h.kid_avatar} {h.kid_name}</div>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(h.id)}>🗑️</button>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">➕ Add Daily Habit</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">👶 Assign to Kid</label>
                  <select className="form-select" required value={form.kid_id} onChange={e => setForm({...form, kid_id: e.target.value})}>
                    <option value="">Select kid...</option>
                    {kids.map(k => <option key={k.id} value={k.id}>{k.avatar} {k.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">🎨 Habit Icon</label>
                  <div style={{display:'flex', flexWrap:'wrap', gap:8}}>
                    {HABIT_ICONS.map(ic => (
                      <button key={ic} type="button" onClick={() => setForm({...form, icon: ic})}
                        style={{fontSize:'1.4rem', padding:'6px', border: form.icon === ic ? '3px solid var(--primary)' : '2px solid var(--border)', borderRadius:10, background: form.icon === ic ? 'var(--purple-light)' : '#fff', cursor:'pointer'}}>
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">📋 Habit Title</label>
                  <input className="form-input" required placeholder="e.g. Read for 20 minutes" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">📁 Category</label>
                    <select className="form-select" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">⭐ Points/Day</label>
                    <input className="form-input" type="number" min={1} max={50} value={form.points} onChange={e => setForm({...form, points: parseInt(e.target.value)})} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{width:'100%'}}>✨ Create Habit</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
