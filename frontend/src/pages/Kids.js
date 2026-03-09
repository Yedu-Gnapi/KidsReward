import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import { getLevelInfo } from '../utils/levels';

const AVATARS = ['🦄', '🐶', '🐱', '🐸', '🦊', '🐻', '🐼', '🐨', '🦁', '🐯', '🐺', '🦋', '🌟', '🚀', '🌈', '🎮', '⚽', '🎨'];

export default function Kids() {
  const [kids, setKids] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showQR, setShowQR] = useState(null);
  const [form, setForm] = useState({ name: '', age: '', avatar: '🦄' });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qrData, setQrData] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try { const r = await api.get('/kids'); setKids(r.data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/kids/${editId}`, form);
        setMsg('Kid updated!');
      } else {
        await api.post('/kids', form);
        setMsg('Kid added!');
      }
      setShowModal(false); setForm({ name: '', age: '', avatar: '🦄' }); setEditId(null);
      load();
    } catch (err) { setMsg(err.response?.data?.error || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this kid profile?')) return;
    try { await api.delete(`/kids/${id}`); load(); }
    catch (e) { alert('Error deleting'); }
  };

  const handleShowQR = async (kid) => {
    setShowQR(kid);
    try {
      const r = await api.get(`/kids/${kid.id}/qr`);
      setQrData(r.data);
    } catch (e) { console.error(e); }
  };

  const openEdit = (kid) => {
    setForm({ name: kid.name, age: kid.age, avatar: kid.avatar });
    setEditId(kid.id);
    setShowModal(true);
  };

  if (loading) return (
    <div className="app-layout"><Sidebar />
      <div className="main-content"><div className="loading"><div className="spinner"/>Loading...</div></div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">👨‍👧‍👦 My Kids</h1>
            <p className="page-subtitle">Manage your children's profiles</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditId(null); setForm({ name: '', age: '', avatar: '🦄' }); }}>
            ➕ Add Kid
          </button>
        </div>

        {msg && <div className="alert alert-success">{msg}</div>}

        {kids.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <span className="emoji">👶</span>
              <h3>No kids yet</h3>
              <p>Add your first child to start assigning tasks and rewards!</p>
              <button className="btn btn-primary" style={{marginTop:16}} onClick={() => setShowModal(true)}>➕ Add First Kid</button>
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {kids.map(kid => {
              const lvl = getLevelInfo(kid.xp ?? 0);
              const pct = Math.min(100, ((kid.xp ?? 0) / lvl.next) * 100);
              return (
                <div key={kid.id} className="card" style={{textAlign:'center', position:'relative'}}>
                  <div style={{fontSize:'4rem', marginBottom:8}}>{kid.avatar}</div>
                  <h3 style={{fontSize:'1.3rem', marginBottom:4}}>{kid.name}</h3>
                  <div style={{color:'var(--text-light)', marginBottom:8}}>Age {kid.age} • {lvl.badge} {lvl.label}</div>

                  <div style={{background:'var(--purple-light)', borderRadius:12, padding:'10px 16px', marginBottom:16}}>
                    <div style={{fontSize:'2rem', fontWeight:900, color:'var(--primary)', fontFamily:"'Baloo 2', cursive"}}>⭐ {kid.points}</div>
                    <div style={{fontSize:'0.82rem', color:'var(--text-light)'}}>Total Points</div>
                  </div>

                  <div className="level-section" style={{marginBottom:16}}>
                    <div className="level-label">
                      <span>⚡ Level {lvl.level} of 50</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{width:`${pct}%`}}/>
                    </div>
                  </div>

                  <div style={{display:'flex', flexDirection:'column', gap:8}}>
                    <button className="btn btn-primary btn-sm" onClick={() => handleShowQR(kid)}>📱 Show QR Code</button>
                    <div style={{display:'flex', gap:8}}>
                      <button className="btn btn-outline btn-sm" style={{flex:1}} onClick={() => openEdit(kid)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" style={{flex:1}} onClick={() => handleDelete(kid.id)}>🗑️ Delete</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">{editId ? '✏️ Edit Kid' : '➕ Add Kid'}</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">👤 Kid's Name</label>
                  <input className="form-input" required placeholder="e.g. Emma" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">🎂 Age</label>
                  <input className="form-input" type="number" required min={1} max={18} placeholder="Age" value={form.age} onChange={e => setForm({...form, age: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">🎨 Choose Avatar</label>
                  <div style={{display:'flex', flexWrap:'wrap', gap:8, marginTop:8}}>
                    {AVATARS.map(a => (
                      <button key={a} type="button" onClick={() => setForm({...form, avatar: a})}
                        style={{fontSize:'1.6rem', padding:'8px', border: form.avatar === a ? '3px solid var(--primary)' : '2px solid var(--border)', borderRadius:12, background: form.avatar === a ? 'var(--purple-light)' : '#fff', cursor:'pointer'}}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{width:'100%', marginTop:8}}>
                  {editId ? '💾 Save Changes' : '✨ Add Kid'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* QR Modal */}
        {showQR && (
          <div className="modal-overlay" onClick={() => { setShowQR(null); setQrData(null); }}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">📱 QR Code for {showQR.name}</h3>
                <button className="modal-close" onClick={() => { setShowQR(null); setQrData(null); }}>✕</button>
              </div>
              {qrData ? (
                <div className="qr-container">
                  <img src={qrData.qr_image} alt="QR Code" style={{width:260, height:260}} />
                  <div className="qr-instructions">
                    <strong>How kids login:</strong><br/>
                    1. Open your phone camera<br/>
                    2. Point it at this QR code<br/>
                    3. Tap the link — it opens automatically! 🚀
                  </div>
                  <div style={{marginTop:12, background:'var(--bg)', borderRadius:10, padding:12, wordBreak:'break-all', fontSize:'0.78rem', fontFamily:'monospace', color:'var(--text-light)'}}>
                    🔗 URL: {qrData.kid_login_url || `Opens: Kid Login page`}
                  </div>
                  <div style={{marginTop:8, background:'var(--bg)', borderRadius:10, padding:12, wordBreak:'break-all', fontSize:'0.78rem', fontFamily:'monospace', color:'var(--text-light)'}}>
                    🔑 Token: {qrData.qr_token}
                  </div>
                  <button className="btn btn-outline btn-sm" style={{marginTop:12}} onClick={() => navigator.clipboard.writeText(qrData.qr_token)}>
                    📋 Copy Token
                  </button>
                </div>
              ) : (
                <div className="loading"><div className="spinner"/>Generating QR...</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
