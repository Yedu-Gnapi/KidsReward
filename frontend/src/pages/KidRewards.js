import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Sidebar from '../components/Sidebar';
import LevelBar from '../components/LevelBar';

export default function KidRewards() {
  const { kid } = useAuth();
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');
  const [redeeming, setRedeeming] = useState(null);

  const load = async () => {
    try {
      const [rRes, redemRes, profRes] = await Promise.all([
        api.get('/rewards'),
        api.get('/rewards/my-redemptions'),
        api.get(`/kids/profile/${kid.id}`)
      ]);
      setRewards(rRes.data);
      setRedemptions(redemRes.data);
      setProfile(profRes.data);
    } catch (e) {} finally { setLoading(false); }
  };
  useEffect(() => { if (kid) load(); }, [kid]);

  const handleRedeem = async (reward) => {
    if (!(profile?.points >= reward.points_required)) {
      setMsg(`❌ You need ${reward.points_required - profile.points} more points!`);
      setMsgType('error'); return;
    }
    if (!window.confirm(`Redeem "${reward.name}" for ⭐ ${reward.points_required} points?\nMom/Dad will need to approve!`)) return;
    setRedeeming(reward.id);
    try {
      await api.post('/rewards/redeem', { reward_id: reward.id });
      setMsg(`🎉 "${reward.name}" requested! Waiting for Mom/Dad to approve!`);
      setMsgType('success');
      load();
    } catch (e) {
      setMsg(e.response?.data?.error || 'Error redeeming');
      setMsgType('error');
    } finally { setRedeeming(null); }
  };

  if (loading) return (
    <div className="app-layout"><Sidebar />
      <div className="main-content"><div className="loading"><div className="spinner" />Loading shop...</div></div>
    </div>
  );

  const myPoints = profile?.points || 0;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ fontFamily: "'Baloo 2', cursive" }}>

        {/* Level progress bar */}
        {/* <LevelBar points={myPoints} /> */}
        <LevelBar xp={profile?.xp || 0} pts={myPoints} />

        <div className="page-header">
          <div>
            <h1 className="page-title">🏪 Rewards Shop</h1>
            <p className="page-subtitle">Spend your points on awesome rewards!</p>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #6C63FF, #9C8FFF)', color: '#fff', padding: '12px 24px', borderRadius: 14, fontWeight: 900, fontSize: '1.1rem' }}>
            ⭐ {myPoints} points
          </div>
        </div>

        {msg && (
          <div className={`alert ${msgType === 'success' ? 'alert-success' : 'alert-error'}`} onClick={() => setMsg('')}>
            {msg} <span style={{ float: 'right', cursor: 'pointer' }}>✕</span>
          </div>
        )}

        <h3 style={{ marginBottom: 16, fontSize: '1.1rem', fontWeight: 800 }}>🎁 Available Rewards</h3>
        {rewards.length === 0 ? (
          <div className="card"><div className="empty-state"><span className="emoji">🎁</span><h3>No rewards yet</h3><p>Ask Mom or Dad to add rewards!</p></div></div>
        ) : (
          <div className="grid-3" style={{ marginBottom: 32 }}>
            {rewards.map(r => {
              const canAfford = myPoints >= r.points_required;
              return (
                <div key={r.id} className="reward-card" style={{ opacity: canAfford ? 1 : 0.65, filter: canAfford ? 'none' : 'grayscale(30%)' }}>
                  <div className="reward-icon">{r.icon}</div>
                  <div className="reward-name">{r.name}</div>
                  {r.description && <div style={{ color: 'var(--text-light)', fontSize: '0.83rem', marginBottom: 8 }}>{r.description}</div>}
                  <div className="reward-points">⭐ {r.points_required} points</div>
                  {!canAfford && <div style={{ color: 'var(--secondary)', fontSize: '0.8rem', marginTop: 6 }}>Need {r.points_required - myPoints} more ⭐</div>}
                  <button
                    className={`btn btn-sm ${canAfford ? 'btn-secondary' : 'btn-outline'}`}
                    style={{ marginTop: 12, width: '100%', fontFamily: "'Baloo 2', cursive" }}
                    onClick={() => handleRedeem(r)}
                    disabled={!canAfford || redeeming === r.id}>
                    {redeeming === r.id ? '⏳...' : canAfford ? '🙋 Request This!' : '🔒 Not enough points'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {redemptions.length > 0 && (
          <div className="card">
            <h3 className="section-title" style={{ marginBottom: 16 }}>📜 My Reward Requests</h3>
            {redemptions.map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: '2rem' }}>{r.reward_icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800 }}>{r.reward_name}</div>
                  <div style={{ color: 'var(--text-light)', fontSize: '0.82rem' }}>{new Date(r.redeemed_at).toLocaleDateString()}</div>
                </div>
                <span className={`badge ${r.status === 'approved' ? 'badge-completed' : r.status === 'rejected' ? 'badge-rejected' : 'badge-awaiting'}`}>
                  {r.status === 'approved' ? '✅ Approved!' : r.status === 'rejected' ? '❌ Rejected' : '⏳ Waiting...'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
