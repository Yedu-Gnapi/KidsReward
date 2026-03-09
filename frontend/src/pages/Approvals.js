import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

export default function Approvals() {
  const [awaitingTasks, setAwaitingTasks] = useState([]);
  const [pendingRewards, setPendingRewards] = useState([]);
  const [tab, setTab] = useState('tasks');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [tasksRes, rewardsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/rewards/redemptions')
      ]);
      setAwaitingTasks(tasksRes.data.filter(t => t.status === 'awaiting_approval'));
      setPendingRewards(rewardsRes.data.filter(r => r.status === 'pending'));
    } catch (e) {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const approveTask = async (id) => {
    try { await api.put(`/tasks/${id}/approve`); setMsg('✅ Task approved! Points awarded!'); load(); }
    catch (e) { setMsg('Error'); }
  };

  const rejectTask = async (id) => {
    try { await api.put(`/tasks/${id}/reject`); setMsg('Task sent back to kid'); load(); }
    catch (e) { setMsg('Error'); }
  };

  const approveReward = async (id) => {
    try { await api.put(`/rewards/redemptions/${id}/approve`); setMsg('🎁 Reward approved!'); load(); }
    catch (e) { setMsg('Error'); }
  };

  const rejectReward = async (id) => {
    try { await api.put(`/rewards/redemptions/${id}/reject`); setMsg('Reward rejected, points refunded'); load(); }
    catch (e) { setMsg('Error'); }
  };

  if (loading) return (
    <div className="app-layout"><Sidebar />
      <div className="main-content"><div className="loading"><div className="spinner"/>Loading...</div></div>
    </div>
  );

  const totalPending = awaitingTasks.length + pendingRewards.length;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">✔️ Approvals Center</h1>
            <p className="page-subtitle">Review and approve your kids' requests</p>
          </div>
          {totalPending > 0 && (
            <div style={{background:'var(--secondary)', color:'#fff', padding:'10px 20px', borderRadius:12, fontWeight:800, fontSize:'1rem'}}>
              🔔 {totalPending} pending approval{totalPending > 1 ? 's' : ''}
            </div>
          )}
        </div>

        {msg && <div className="alert alert-success" onClick={() => setMsg('')}>{msg}</div>}

        {/* Tabs */}
        <div style={{display:'flex', gap:12, marginBottom:24}}>
          <button className={`btn ${tab === 'tasks' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('tasks')}>
            ✅ Task Completions
            {awaitingTasks.length > 0 && <span style={{marginLeft:8, background:'#FF6584', color:'#fff', padding:'2px 8px', borderRadius:20, fontSize:'0.8rem'}}>{awaitingTasks.length}</span>}
          </button>
          <button className={`btn ${tab === 'rewards' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('rewards')}>
            🎁 Reward Requests
            {pendingRewards.length > 0 && <span style={{marginLeft:8, background:'#FF6584', color:'#fff', padding:'2px 8px', borderRadius:20, fontSize:'0.8rem'}}>{pendingRewards.length}</span>}
          </button>
        </div>

        {tab === 'tasks' && (
          <div>
            {awaitingTasks.length === 0 ? (
              <div className="card"><div className="empty-state"><span className="emoji">🎉</span><h3>All caught up!</h3><p>No tasks waiting for approval</p></div></div>
            ) : awaitingTasks.map(task => (
              <div key={task.id} className="card" style={{marginBottom:16, borderLeft:'4px solid var(--warning)'}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12}}>
                  <div style={{display:'flex', alignItems:'center', gap:12}}>
                    <span style={{fontSize:'2rem'}}>{task.kid_avatar}</span>
                    <div>
                      <div style={{fontWeight:900, fontSize:'1.05rem'}}>{task.title}</div>
                      <div style={{color:'var(--text-light)', fontSize:'0.85rem'}}>{task.kid_name} • ⭐ {task.points} points</div>
                    </div>
                  </div>
                  <span className="badge badge-awaiting">🔔 Awaiting Review</span>
                </div>
                {task.description && <p style={{color:'var(--text-light)', fontSize:'0.9rem', marginBottom:12}}>{task.description}</p>}
                {task.proof_image && (
                  <div style={{marginBottom:14}}>
                    <div style={{fontSize:'0.82rem', fontWeight:700, marginBottom:6, color:'var(--text-light)'}}>📸 Proof Photo:</div>
                    <img src={`http://localhost:8010${task.proof_image}`} alt="Proof" style={{maxWidth:320, borderRadius:12, border:'2px solid var(--border)'}}/>
                  </div>
                )}
                {task.completed_at && <div style={{fontSize:'0.82rem', color:'var(--text-light)', marginBottom:12}}>⏰ Submitted: {new Date(task.completed_at).toLocaleString()}</div>}
                <div style={{display:'flex', gap:10}}>
                  <button className="btn btn-success" onClick={() => approveTask(task.id)}>✅ Approve & Award {task.points} pts</button>
                  <button className="btn btn-danger btn-sm" onClick={() => rejectTask(task.id)}>❌ Send Back</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'rewards' && (
          <div>
            {pendingRewards.length === 0 ? (
              <div className="card"><div className="empty-state"><span className="emoji">🎉</span><h3>No reward requests!</h3><p>Kids haven't requested any rewards yet</p></div></div>
            ) : pendingRewards.map(r => (
              <div key={r.id} className="card" style={{marginBottom:16, borderLeft:'4px solid var(--secondary)'}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12}}>
                  <div style={{display:'flex', alignItems:'center', gap:12}}>
                    <span style={{fontSize:'2.5rem'}}>{r.reward_icon}</span>
                    <div>
                      <div style={{fontWeight:900, fontSize:'1.05rem'}}>{r.reward_name}</div>
                      <div style={{color:'var(--text-light)', fontSize:'0.85rem'}}>{r.kid_avatar} {r.kid_name} • ⭐ {r.points_required} points</div>
                    </div>
                  </div>
                  <span className="badge badge-pending">⏳ Pending</span>
                </div>
                <div style={{fontSize:'0.82rem', color:'var(--text-light)', marginBottom:12}}>
                  🕐 Requested: {new Date(r.redeemed_at).toLocaleString()}
                </div>
                <div style={{display:'flex', gap:10}}>
                  <button className="btn btn-success" onClick={() => approveReward(r.id)}>🎁 Approve Reward</button>
                  <button className="btn btn-danger btn-sm" onClick={() => rejectReward(r.id)}>❌ Reject & Refund</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
