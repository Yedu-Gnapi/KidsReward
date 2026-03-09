import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

const ICONS = ['🎁', '🍫', '📺', '🎮', '🎬', '🍕', '🧸', '🚴', '⚽', '🎯', '🎨', '📚', '🌟', '💰', '🎉', '🏖️'];

export default function Rewards() {
  const [rewards, setRewards] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', points_required: 50, icon: '🎁' });
  const [msg, setMsg] = useState('');

  const load = async () => {
    const r = await api.get('/rewards'); setRewards(r.data);
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.put(`/rewards/${editId}`, form); setMsg('Reward updated!'); }
      else { await api.post('/rewards', form); setMsg('Reward created!'); }
      setShowModal(false); setEditId(null); setForm({ name: '', description: '', points_required: 50, icon: '🎁' });
      load();
    } catch (e) { setMsg('Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this reward?')) return;
    await api.delete(`/rewards/${id}`); load();
  };

  const openEdit = (r) => {
    setForm({ name: r.name, description: r.description || '', points_required: r.points_required, icon: r.icon });
    setEditId(r.id); setShowModal(true);
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">🎁 Reward Store</h1>
            <p className="page-subtitle">Create rewards kids can earn with their points</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditId(null); setForm({ name: '', description: '', points_required: 50, icon: '🎁' }); }}>
            ➕ Add Reward
          </button>
        </div>

        {msg && <div className="alert alert-success">{msg}</div>}

        {rewards.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <span className="emoji">🎁</span>
              <h3>No rewards yet</h3>
              <p>Create rewards to motivate your kids!</p>
              <button className="btn btn-primary" style={{marginTop:16}} onClick={() => setShowModal(true)}>➕ Create First Reward</button>
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {rewards.map(r => (
              <div key={r.id} className="reward-card">
                <div className="reward-icon">{r.icon}</div>
                <div className="reward-name">{r.name}</div>
                {r.description && <div style={{fontSize:'0.85rem', color:'var(--text-light)', marginBottom:8}}>{r.description}</div>}
                <div className="reward-points">⭐ {r.points_required} points</div>
                <div style={{display:'flex', gap:8, marginTop:14, justifyContent:'center'}}>
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(r)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">{editId ? '✏️ Edit Reward' : '➕ Create Reward'}</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">🎨 Choose Icon</label>
                  <div style={{display:'flex', flexWrap:'wrap', gap:8}}>
                    {ICONS.map(ic => (
                      <button key={ic} type="button" onClick={() => setForm({...form, icon: ic})}
                        style={{fontSize:'1.5rem', padding:'6px', border: form.icon === ic ? '3px solid var(--secondary)' : '2px solid var(--border)', borderRadius:10, background: form.icon === ic ? '#FFF0F3' : '#fff', cursor:'pointer'}}>
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">🎁 Reward Name</label>
                  <input className="form-input" required placeholder="e.g. Extra screen time" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">📝 Description</label>
                  <input className="form-input" placeholder="e.g. 30 minutes of TV time" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">⭐ Points Required</label>
                  <input className="form-input" type="number" min={1} required value={form.points_required} onChange={e => setForm({...form, points_required: parseInt(e.target.value)})} />
                </div>
                <button type="submit" className="btn btn-secondary" style={{width:'100%'}}>
                  {editId ? '💾 Save' : '✨ Create Reward'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
