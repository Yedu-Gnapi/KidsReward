import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [kids, setKids] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, kidsRes, tasksRes] = await Promise.all([
          api.get('/habits/dashboard/parent'),
          api.get('/kids'),
          api.get('/tasks')
        ]);
        setStats(statsRes.data);
        setKids(kidsRes.data);
        setRecentTasks(tasksRes.data.slice(0, 5));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const statCards = stats ? [
    { label: 'My Kids', value: stats.total_kids, icon: '👨‍👧‍👦', color: '#EEF2FF', iconBg: '#6C63FF' },
    { label: 'Pending Tasks', value: stats.pending_tasks, icon: '⏳', color: '#FFF7ED', iconBg: '#FFB347' },
    { label: 'Awaiting Approval', value: stats.awaiting_approval, icon: '🔔', color: '#FFF0F3', iconBg: '#FF6584' },
    { label: 'Completed Tasks', value: stats.completed_tasks, icon: '✅', color: '#EDFDF8', iconBg: '#43D39E' },
    { label: 'Reward Requests', value: stats.pending_rewards, icon: '🎁', color: '#FFFBEB', iconBg: '#F59E0B' },
  ] : [];

  const getStatusBadge = (status) => {
    const map = { pending: '⏳ Pending', completed: '✅ Done', awaiting_approval: '🔔 Waiting', rejected: '❌ Rejected' };
    const cls = { pending: 'badge-pending', completed: 'badge-completed', awaiting_approval: 'badge-awaiting', rejected: 'badge-rejected' };
    return <span className={`badge ${cls[status] || 'badge-pending'}`}>{map[status] || status}</span>;
  };

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content"><div className="loading"><div className="spinner"/>Loading dashboard...</div></div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">👋 Welcome back, {user?.name}!</h1>
            <p className="page-subtitle">Here's what's happening with your family today</p>
          </div>
          <div style={{fontSize:'2rem'}}>{new Date().toLocaleDateString('en-US', {weekday:'long', month:'short', day:'numeric'})}</div>
        </div>

        {/* Stat Cards */}
        <div className="grid-4" style={{marginBottom:28}}>
          {statCards.map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-icon" style={{background: s.color}}>
                <span style={{fontSize:'1.6rem'}}>{s.icon}</span>
              </div>
              <div className="stat-info">
                <div className="value" style={{color: s.iconBg}}>{s.value}</div>
                <div className="label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid-2">
          {/* Kids Overview */}
          <div className="card">
            <div className="section-header">
              <h3 className="section-title">👨‍👧‍👦 My Kids</h3>
              <a href="/kids" className="btn btn-outline btn-sm">Manage</a>
            </div>
            {kids.length === 0 ? (
              <div className="empty-state">
                <span className="emoji">👶</span>
                <h3>No kids yet</h3>
                <p>Add your first child to get started</p>
                <a href="/kids" className="btn btn-primary" style={{marginTop:12}}>Add Kid</a>
              </div>
            ) : (
              <div style={{display:'flex', flexDirection:'column', gap:12}}>
                {kids.map(kid => (
                  <div key={kid.id} style={{display:'flex', alignItems:'center', gap:14, padding:'12px 16px', background:'var(--purple-light)', borderRadius:14}}>
                    <span style={{fontSize:'2rem'}}>{kid.avatar}</span>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:800}}>{kid.name}</div>
                      <div style={{fontSize:'0.82rem', color:'var(--text-light)'}}>Age {kid.age} • Level {kid.level}</div>
                    </div>
                    <div style={{textAlign:'right'}}>
                      <div style={{fontWeight:900, color:'var(--primary)', fontSize:'1.1rem'}}>⭐ {kid.points}</div>
                      <div style={{fontSize:'0.78rem', color:'var(--text-light)'}}>points</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Tasks */}
          <div className="card">
            <div className="section-header">
              <h3 className="section-title">📋 Recent Tasks</h3>
              <a href="/tasks" className="btn btn-outline btn-sm">All Tasks</a>
            </div>
            {recentTasks.length === 0 ? (
              <div className="empty-state">
                <span className="emoji">📝</span>
                <h3>No tasks yet</h3>
                <p>Create tasks for your kids!</p>
              </div>
            ) : (
              recentTasks.map(task => (
                <div key={task.id} className={`task-card ${task.status}`}>
                  <div className="task-header">
                    <div>
                      <span className="task-title">{task.title}</span>
                      <span style={{marginLeft:8, fontSize:'0.85rem', color:'var(--text-light)'}}>
                        → {task.kid_avatar} {task.kid_name}
                      </span>
                    </div>
                    {getStatusBadge(task.status)}
                  </div>
                  <div className="task-points">⭐ {task.points} pts</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Tips */}
        {kids.length === 0 && (
          <div className="card" style={{marginTop:20, background:'linear-gradient(135deg, #6C63FF, #9C8FFF)', color:'#fff'}}>
            <h3 style={{marginBottom:12}}>🚀 Getting Started</h3>
            <div className="grid-3">
              {[
                { step:'1', title:'Add a Kid', desc:'Create profiles for your children', link:'/kids', icon:'👶' },
                { step:'2', title:'Create Tasks', desc:'Assign tasks with reward points', link:'/tasks', icon:'✅' },
                { step:'3', title:'Setup Rewards', desc:'Create rewards kids can earn', link:'/rewards', icon:'🎁' },
              ].map(s => (
                <a key={s.step} href={s.link} style={{background:'rgba(255,255,255,0.15)', borderRadius:14, padding:16, textDecoration:'none', color:'#fff', display:'block', textAlign:'center'}}>
                  <div style={{fontSize:'2rem', marginBottom:8}}>{s.icon}</div>
                  <div style={{fontWeight:800, marginBottom:4}}>Step {s.step}: {s.title}</div>
                  <div style={{fontSize:'0.85rem', opacity:0.8}}>{s.desc}</div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
