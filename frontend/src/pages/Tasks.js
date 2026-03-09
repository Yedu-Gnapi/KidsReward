import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [kids, setKids] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ kid_id: '', title: '', description: '', points: 10, due_date: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const [t, k] = await Promise.all([api.get('/tasks'), api.get('/kids')]);
      setTasks(t.data); setKids(k.data);
    } catch (e) {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editTask) { await api.put(`/tasks/${editTask.id}`, form); setMsg('Task updated!'); }
      else { await api.post('/tasks', form); setMsg('Task created!'); }
      setShowModal(false); setForm({ kid_id: '', title: '', description: '', points: 10, due_date: '' }); setEditTask(null);
      load();
    } catch (err) { setMsg(err.response?.data?.error || 'Error saving task'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${id}`); load();
  };

  const handleApprove = async (id) => {
    try { await api.put(`/tasks/${id}/approve`); setMsg('Task approved! Points awarded ✅'); load(); }
    catch (e) { setMsg('Error approving'); }
  };

  const handleReject = async (id) => {
    try { await api.put(`/tasks/${id}/reject`); setMsg('Task sent back'); load(); }
    catch (e) { setMsg('Error'); }
  };

  const openEdit = (task) => {
    setEditTask(task);
    setForm({ kid_id: task.kid_id, title: task.title, description: task.description || '', points: task.points, due_date: task.due_date ? task.due_date.split('T')[0] : '' });
    setShowModal(true);
  };

  const statusMap = { pending:'⏳ Pending', awaiting_approval:'🔔 Awaiting', completed:'✅ Done', rejected:'❌ Rejected' };
  const statusClass = { pending:'badge-pending', awaiting_approval:'badge-awaiting', completed:'badge-completed', rejected:'badge-rejected' };

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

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
            <h1 className="page-title">✅ Task Management</h1>
            <p className="page-subtitle">Create and manage tasks for your kids</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditTask(null); setForm({ kid_id: '', title: '', description: '', points: 10, due_date: '' }); }}>
            ➕ New Task
          </button>
        </div>

        {msg && <div className="alert alert-success" onClick={() => setMsg('')}>{msg} <span style={{float:'right', cursor:'pointer'}}>✕</span></div>}

        {/* Filter tabs */}
        <div style={{display:'flex', gap:8, marginBottom:20}}>
          {['all', 'pending', 'awaiting_approval', 'completed'].map(f => (
            <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(f)}>
              {f === 'all' ? '📋 All' : f === 'awaiting_approval' ? '🔔 Awaiting' : f === 'pending' ? '⏳ Pending' : '✅ Done'}
              <span style={{marginLeft:4, background:'rgba(255,255,255,0.3)', padding:'1px 6px', borderRadius:10}}>
                {f === 'all' ? tasks.length : tasks.filter(t => t.status === f).length}
              </span>
            </button>
          ))}
        </div>

        {/* Tasks List */}
        {filtered.length === 0 ? (
          <div className="card"><div className="empty-state"><span className="emoji">📝</span><h3>No tasks found</h3></div></div>
        ) : (
          filtered.map(task => (
            <div key={task.id} className={`task-card ${task.status}`}>
              <div className="task-header">
                <div style={{display:'flex', alignItems:'center', gap:10}}>
                  <span style={{fontSize:'1.2rem'}}>{task.kid_avatar}</span>
                  <div>
                    <div className="task-title">{task.title}</div>
                    <div style={{fontSize:'0.82rem', color:'var(--text-light)'}}>For: {task.kid_name}</div>
                  </div>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:8}}>
                  <span className={`badge ${statusClass[task.status] || ''}`}>{statusMap[task.status]}</span>
                  <span className="task-points">⭐ {task.points}</span>
                </div>
              </div>
              {task.description && <div className="task-desc">{task.description}</div>}
              {task.due_date && <div style={{fontSize:'0.82rem', color:'var(--text-light)', marginBottom:8}}>📅 Due: {new Date(task.due_date).toLocaleDateString()}</div>}

              {/* Proof image */}
              {task.proof_image && (
                <div style={{marginBottom:10}}>
                  <img src={`http://localhost:8010${task.proof_image}`} alt="Proof" style={{width:'100%', maxWidth:300, borderRadius:10, border:'2px solid var(--border)'}}/>
                  <div style={{fontSize:'0.8rem', color:'var(--text-light)', marginTop:4}}>📸 Proof uploaded by kid</div>
                </div>
              )}

              <div className="task-footer">
                <div style={{display:'flex', gap:8}}>
                  {task.status === 'awaiting_approval' && (
                    <>
                      <button className="btn btn-success btn-sm" onClick={() => handleApprove(task.id)}>✅ Approve</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleReject(task.id)}>❌ Reject</button>
                    </>
                  )}
                  {(task.status === 'pending' || task.status === 'awaiting_approval') && (
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(task)}>✏️ Edit</button>
                  )}
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task.id)}>🗑️</button>
                </div>
                {task.completed_at && <span style={{fontSize:'0.8rem', color:'var(--text-light)'}}>Completed: {new Date(task.completed_at).toLocaleDateString()}</span>}
              </div>
            </div>
          ))
        )}

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">{editTask ? '✏️ Edit Task' : '➕ Create Task'}</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>
              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">👶 Assign to Kid</label>
                  <select className="form-select" required value={form.kid_id} onChange={e => setForm({...form, kid_id: e.target.value})}>
                    <option value="">Select a kid...</option>
                    {kids.map(k => <option key={k.id} value={k.id}>{k.avatar} {k.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">📋 Task Title</label>
                  <input className="form-input" required placeholder="e.g. Clean your room" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">📝 Description (optional)</label>
                  <textarea className="form-input" rows={3} placeholder="Describe what needs to be done..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{resize:'vertical'}}/>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">⭐ Points Reward</label>
                    <input className="form-input" type="number" min={1} max={1000} value={form.points} onChange={e => setForm({...form, points: parseInt(e.target.value)})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">📅 Due Date</label>
                    <input className="form-input" type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{width:'100%'}}>
                  {editTask ? '💾 Update Task' : '✨ Create Task'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
