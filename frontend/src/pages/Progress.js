import React, { useState, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function Progress() {
  const [kids, setKids] = useState([]);
  const [selectedKid, setSelectedKid] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [points, setPoints] = useState([]);

  useEffect(() => {
    api.get('/kids').then(r => { setKids(r.data); if (r.data.length > 0) setSelectedKid(r.data[0]); });
  }, []);

  useEffect(() => {
    if (!selectedKid) return;
    api.get(`/tasks/kid/${selectedKid.id}`).then(r => setTasks(r.data));
    api.get(`/kids/${selectedKid.id}/points`).then(r => setPoints(r.data));
  }, [selectedKid]);

  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = tasks.filter(t => t.status === 'pending').length;
  const awaiting = tasks.filter(t => t.status === 'awaiting_approval').length;
  const total = tasks.length;

  const taskChart = {
    labels: ['Completed ✅', 'Pending ⏳', 'Awaiting 🔔'],
    datasets: [{ data: [completed, pending, awaiting], backgroundColor: ['#43D39E', '#FFB347', '#FF6584'], borderWidth: 0 }]
  };

  // Points over time (last 7 earned)
  const earnPoints = points.filter(p => p.type === 'earn').slice(0, 7).reverse();
  const pointChart = {
    labels: earnPoints.map(p => new Date(p.created_at).toLocaleDateString('en-US', {month:'short', day:'numeric'})),
    datasets: [{
      label: 'Points Earned',
      data: earnPoints.map(p => p.points),
      backgroundColor: '#6C63FF',
      borderRadius: 8,
    }]
  };

  const getLevelInfo = (pts) => {
    if (pts < 50) return { level: 1, label: 'Beginner 🌱', next: 50 };
    if (pts < 150) return { level: 2, label: 'Explorer 🌿', next: 150 };
    if (pts < 300) return { level: 3, label: 'Star ⭐', next: 300 };
    if (pts < 500) return { level: 4, label: 'Champion 🌟', next: 500 };
    return { level: 5, label: 'Legend 🏆', next: pts };
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">📊 Progress Dashboard</h1>
            <p className="page-subtitle">Track your kids' performance and growth</p>
          </div>
        </div>

        {/* Kid selector */}
        <div style={{display:'flex', gap:12, marginBottom:24, flexWrap:'wrap'}}>
          {kids.map(k => (
            <button key={k.id} onClick={() => setSelectedKid(k)}
              className={`btn ${selectedKid?.id === k.id ? 'btn-primary' : 'btn-outline'}`}>
              {k.avatar} {k.name}
            </button>
          ))}
        </div>

        {selectedKid ? (
          <>
            {/* Kid Summary */}
            <div className="card" style={{marginBottom:24, background:'linear-gradient(135deg, #6C63FF, #9C8FFF)', color:'#fff'}}>
              <div style={{display:'flex', alignItems:'center', gap:20}}>
                <div style={{fontSize:'4rem'}}>{selectedKid.avatar}</div>
                <div style={{flex:1}}>
                  <h2 style={{color:'#fff', fontSize:'1.8rem'}}>{selectedKid.name}</h2>
                  <div style={{opacity:0.85}}>Age {selectedKid.age} • {getLevelInfo(selectedKid.points).label}</div>
                  <div style={{marginTop:8}}>
                    <div style={{display:'flex', justifyContent:'space-between', marginBottom:6, opacity:0.85, fontSize:'0.85rem'}}>
                      <span>Level Progress</span>
                      <span>{selectedKid.points} / {getLevelInfo(selectedKid.points).next} pts</span>
                    </div>
                    <div style={{height:8, background:'rgba(255,255,255,0.3)', borderRadius:10}}>
                      <div style={{height:'100%', background:'#FFB347', borderRadius:10, width:`${Math.min(100,(selectedKid.points/getLevelInfo(selectedKid.points).next)*100)}%`}}/>
                    </div>
                  </div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:'3rem', fontWeight:900, fontFamily:"'Baloo 2', cursive"}}>⭐ {selectedKid.points}</div>
                  <div style={{opacity:0.8, fontSize:'0.9rem'}}>Total Points</div>
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid-4" style={{marginBottom:24}}>
              {[
                { label: 'Total Tasks', value: total, icon: '📋', color: '#EEF2FF' },
                { label: 'Completed', value: completed, icon: '✅', color: '#EDFDF8' },
                { label: 'Pending', value: pending, icon: '⏳', color: '#FFF7ED' },
                { label: 'Completion Rate', value: total > 0 ? `${Math.round((completed/total)*100)}%` : '0%', icon: '🎯', color: '#FFF0F3' },
              ].map((s, i) => (
                <div key={i} className="stat-card" style={{background: s.color}}>
                  <div style={{fontSize:'2rem'}}>{s.icon}</div>
                  <div className="stat-info">
                    <div className="value">{s.value}</div>
                    <div className="label">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid-2">
              {/* Task breakdown chart */}
              <div className="card">
                <h3 className="section-title" style={{marginBottom:16}}>📊 Task Breakdown</h3>
                {total > 0 ? (
                  <Doughnut data={taskChart} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '65%' }} />
                ) : (
                  <div className="empty-state"><span className="emoji">📊</span><p>No tasks yet</p></div>
                )}
              </div>

              {/* Points history */}
              <div className="card">
                <h3 className="section-title" style={{marginBottom:16}}>💰 Points History</h3>
                {earnPoints.length > 0 ? (
                  <Bar data={pointChart} options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
                ) : (
                  <div className="empty-state"><span className="emoji">💰</span><p>No points earned yet</p></div>
                )}
              </div>
            </div>

            {/* Recent point activity */}
            {points.length > 0 && (
              <div className="card" style={{marginTop:24}}>
                <h3 className="section-title" style={{marginBottom:16}}>📜 Recent Activity</h3>
                <table className="table">
                  <thead><tr><th>Activity</th><th>Type</th><th>Points</th><th>Date</th></tr></thead>
                  <tbody>
                    {points.slice(0, 10).map(p => (
                      <tr key={p.id}>
                        <td>{p.reason}</td>
                        <td><span className={`badge ${p.type === 'earn' ? 'badge-completed' : p.type === 'refund' ? 'badge-pending' : 'badge-awaiting'}`}>{p.type === 'earn' ? '📈 Earned' : p.type === 'refund' ? '↩️ Refund' : '🛍️ Spent'}</span></td>
                        <td style={{fontWeight:900, color: p.points > 0 ? 'var(--accent)' : 'var(--secondary)'}}>{p.points > 0 ? '+' : ''}{p.points}</td>
                        <td style={{color:'var(--text-light)', fontSize:'0.85rem'}}>{new Date(p.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <div className="card"><div className="empty-state"><span className="emoji">👶</span><h3>Add kids first</h3><p>Create kid profiles to view their progress</p></div></div>
        )}
      </div>
    </div>
  );
}
