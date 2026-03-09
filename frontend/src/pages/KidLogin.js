import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function KidLogin() {
  const [qrToken, setQrToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginKid } = useAuth();
  const navigate = useNavigate();

  // ✅ FIX: Auto-read the token from the URL when the QR code is scanned
  // The QR code encodes a URL like: http://192.168.1.100:3010/kid-login?token=xxxx
  // When the phone scans it and opens the browser, this grabs the token automatically
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenFromUrl = params.get('token');
    if (tokenFromUrl) {
      setQrToken(tokenFromUrl);
      // Auto-submit login when token comes from QR scan URL
      handleAutoLogin(tokenFromUrl);
    }
  }, []);

  const handleAutoLogin = async (token) => {
    setLoading(true); setError('');
    try {
      const res = await api.post('/auth/kid-login', { qr_token: token });
      loginKid(res.data.token, res.data.kid);
      navigate('/kid-dashboard');
    } catch (err) {
      setError('Invalid QR code! Please scan the correct code from your parent.');
    } finally { setLoading(false); }
  };

  const handleQRLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      // Parse token whether it's raw or JSON (from QR scan)
      let token = qrToken.trim();
      try {
        const parsed = JSON.parse(token);
        if (parsed.qr_token) token = parsed.qr_token;
      } catch {}
      const res = await api.post('/auth/kid-login', { qr_token: token });
      loginKid(res.data.token, res.data.kid);
      navigate('/kid-dashboard');
    } catch (err) {
      setError('Invalid QR code! Please scan the correct code from your parent.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page" style={{background:'linear-gradient(135deg, #43D39E 0%, #4FC3F7 50%, #FFB347 100%)'}}>
      <div className="auth-card">
        <div className="auth-logo">
          <span className="emoji">🌈</span>
          <h1 style={{color:'#43D39E'}}>Kid Login</h1>
          <p>Ask your parent to show the QR code!</p>
        </div>

        <div style={{background:'linear-gradient(135deg, #EEF2FF, #F5F3FF)', borderRadius:16, padding:24, marginBottom:24, textAlign:'center'}}>
          <div style={{fontSize:'4rem', marginBottom:12}}>📱</div>
          <h3 style={{marginBottom:8}}>How to Login:</h3>
          <ol style={{textAlign:'left', color:'#6B7280', lineHeight:2, fontSize:'0.9rem', paddingLeft:20}}>
            <li>Ask Mom or Dad to open the app</li>
            <li>Go to your profile and click "Show QR Code"</li>
            <li>Scan the QR code with this page or enter the code below</li>
          </ol>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleQRLogin}>
          <div className="form-group">
            <label className="form-label">🔑 Enter QR Code (or paste scanned text)</label>
            <input
              className="form-input"
              placeholder="Paste QR code here..."
              value={qrToken}
              onChange={e => setQrToken(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-success btn-lg" type="submit" disabled={loading} style={{width:'100%', background:'#43D39E'}}>
            {loading ? '⏳ Logging in...' : '🚀 Enter My Space!'}
          </button>
        </form>

        {/* <div style={{textAlign:'center', marginTop:20}}>
          <a href="/login" style={{color:'#6B7280', fontSize:'0.9rem'}}>← Parent Login</a>
        </div> */}
      </div>
    </div>
  );
}
