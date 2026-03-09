import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import LevelBar from '../components/LevelBar';
import ConfettiCelebration from '../components/ConfettiCelebration';

export default function KidTasks() {
  const { kid } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');
  const [submitting, setSubmitting] = useState(null);
  const [proofFile, setProofFile] = useState({});
  const [showCelebration, setShowCelebration] = useState(false);
  const fileRefs = useRef({});

  const load = async () => {
    try {
      const [tasksRes, profRes] = await Promise.all([
        api.get(`/tasks/kid/${kid.id}`),
        api.get(`/kids/profile/${kid.id}`)
      ]);
      setTasks(tasksRes.data);
      setProfile(profRes.data);
    } catch (e) {} finally { setLoading(false); }
  };
  useEffect(() => { if (kid) load(); }, [kid]);

  const handleComplete = async (taskId) => {
    setSubmitting(taskId);
    try {
      const formData = new FormData();
      if (proofFile[taskId]) formData.append('proof', proofFile[taskId]);
      await api.put(`/tasks/${taskId}/complete`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setShowCelebration(true); // 🎉 PARTY TIME!
      setProofFile(prev => { const n = { ...prev }; delete n[taskId]; return n; });
      load();
    } catch (e) {
      setMsg(e.response?.data?.error || 'Error submitting task');
      setMsgType('error');
    } finally { setSubmitting(null); }
  };

  const byStatus = {
    pending: tasks.filter(t => t.status === 'pending'),
    awaiting_approval: tasks.filter(t => t.status === 'awaiting_approval'),
    completed: tasks.filter(t => t.status === 'completed'),
  };

  if (loading) return (
    <div className="app-layout"><Sidebar />
      <div className="main-content"><div className="loading"><div className="spinner" />Loading missions...</div></div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ fontFamily: "'Baloo 2', cursive" }}>

        {/* 🎉 Confetti celebration */}
        <ConfettiCelebration show={showCelebration} onClose={() => setShowCelebration(false)} />

        {/* Level progress bar */}
        <LevelBar xp={profile?.xp || 0} pts={profile?.points || 0} />

        <div className="page-header">
          <div>
            <h1 className="page-title">✅ My Missions</h1>
            <p className="page-subtitle">Complete tasks to earn points and level up!</p>
          </div>
          <div style={{ background: 'var(--purple-light)', padding: '10px 20px', borderRadius: 12, fontWeight: 800, color: 'var(--primary)' }}>
            ⭐ {byStatus.pending.length} tasks to do
          </div>
        </div>

        {msg && (
          <div className={`alert ${msgType === 'success' ? 'alert-success' : 'alert-error'}`} onClick={() => setMsg('')}>
            {msg} <span style={{ float: 'right', cursor: 'pointer' }}>✕</span>
          </div>
        )}

        {/* Pending tasks */}
        {byStatus.pending.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 12, color: 'var(--primary)', fontFamily: "'Baloo 2', cursive" }}>📋 Tasks To Do ({byStatus.pending.length})</h3>
            {byStatus.pending.map(task => (
              <div key={task.id} className="card" style={{ marginBottom: 16, borderLeft: '4px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: 4, fontFamily: "'Baloo 2', cursive" }}>{task.title}</h3>
                    {task.description && <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>{task.description}</p>}
                    {task.due_date && <div style={{ color: 'var(--secondary)', fontSize: '0.82rem', marginTop: 4 }}>📅 Due: {new Date(task.due_date).toLocaleDateString()}</div>}
                  </div>
                  <div style={{ background: 'var(--purple-light)', color: 'var(--primary)', padding: '8px 16px', borderRadius: 12, fontWeight: 900, fontSize: '1.1rem', flexShrink: 0 }}>
                    ⭐ {task.points}
                  </div>
                </div>

                <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 12, marginBottom: 12 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 6 }}>📸 Upload Proof (optional)</div>
                  <input type="file" accept="image/*" ref={el => fileRefs.current[task.id] = el}
                    onChange={e => setProofFile(prev => ({ ...prev, [task.id]: e.target.files[0] }))}
                    style={{ fontSize: '0.85rem' }} />
                  {proofFile[task.id] && <div style={{ color: 'var(--accent)', fontSize: '0.82rem', marginTop: 4 }}>✅ {proofFile[task.id].name}</div>}
                </div>

                <button
                  className="btn btn-primary"
                  style={{
                    width: '100%', fontSize: '1.1rem', padding: '14px',
                    fontFamily: "'Baloo 2', cursive", fontWeight: 900,
                    background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
                    border: 'none', borderRadius: 14,
                    boxShadow: '0 4px 20px rgba(108,99,255,0.4)',
                    transition: 'transform 0.15s',
                  }}
                  onClick={() => handleComplete(task.id)}
                  disabled={submitting === task.id}
                  onMouseOver={e => e.target.style.transform = 'scale(1.02)'}
                  onMouseOut={e => e.target.style.transform = 'scale(1)'}
                >
                  {submitting === task.id ? '⏳ Submitting...' : '🎉 I Did It! Request Approval'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Awaiting approval */}
        {byStatus.awaiting_approval.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 12, color: 'var(--warning)', fontFamily: "'Baloo 2', cursive" }}>🔔 Waiting for Mom/Dad ({byStatus.awaiting_approval.length})</h3>
            {byStatus.awaiting_approval.map(task => (
              <div key={task.id} style={{ background: '#FFF7ED', borderRadius: 14, padding: '16px 20px', marginBottom: 10, borderLeft: '4px solid var(--warning)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>{task.title}</div>
                    <div style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginTop: 4 }}>
                      Submitted {new Date(task.completed_at).toLocaleDateString()} · ⭐ {task.points} pts pending
                    </div>
                  </div>
                  <span className="badge badge-awaiting">⏳ Awaiting Approval</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Completed */}
        {byStatus.completed.length > 0 && (
          <div>
            <h3 style={{ marginBottom: 12, color: 'var(--accent)', fontFamily: "'Baloo 2', cursive" }}>✅ Completed ({byStatus.completed.length})</h3>
            {byStatus.completed.map(task => (
              <div key={task.id} style={{ background: 'var(--green-light)', borderRadius: 14, padding: '14px 20px', marginBottom: 10, borderLeft: '4px solid var(--accent)', opacity: 0.9 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>{task.title}</div>
                    <div style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginTop: 4 }}>✅ Earned ⭐ {task.points} points!</div>
                  </div>
                  <span className="badge badge-completed">✅ Done!</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tasks.length === 0 && (
          <div className="card"><div className="empty-state">
            <span className="emoji">🌟</span>
            <h3>No tasks yet!</h3>
            <p>Ask Mom or Dad to assign you some tasks!</p>
          </div></div>
        )}
      </div>
    </div>
  );
}
