import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import faceApi from '../utils/faceApi';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('password'); // 'password' or 'face'
  const { loginParent } = useAuth();
  const navigate = useNavigate();

  // Face login refs and state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [faceStatus, setFaceStatus] = useState('idle'); // idle | camera | scanning | success
  const [faceMsg, setFaceMsg] = useState('');
  const [countdown, setCountdown] = useState(null);

  // Stop camera when switching away from face tab or leaving page
  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (tab === 'password') {
      stopCamera();
      setFaceStatus('idle');
      setFaceMsg('');
    }
  }, [tab]);

  // ── PASSWORD LOGIN ────────────────────────────────────────────
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', form);
      loginParent(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── FACE LOGIN HELPERS ────────────────────────────────────────
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.9);
  };

  const startFaceLogin = async () => {
    setError('');
    setFaceMsg('📷 Starting camera...');
    setFaceStatus('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setFaceMsg('Look at the camera and click Scan My Face.');
    } catch (err) {
      setFaceStatus('idle');
      setFaceMsg('❌ Camera access denied. Please allow camera permission in your browser and try again.');
    }
  };

  const scanFace = async () => {
    setFaceStatus('scanning');
    // Countdown 3..2..1 before capturing
    for (let c = 3; c >= 1; c--) {
      setCountdown(c);
      await new Promise(r => setTimeout(r, 800));
    }
    setCountdown(null);
    setFaceMsg('🔍 Checking your face...');

    try {
      const imageBase64 = capturePhoto();
      const res = await faceApi.post('/verify', { image: imageBase64 });

      stopCamera();
      setFaceStatus('success');
      setFaceMsg(`✅ ${res.data.message} Logging you in...`);

      // Log in with the token returned by the face service
      setTimeout(() => {
        loginParent(res.data.token, res.data.user);
        navigate('/dashboard');
      }, 1000);

    } catch (err) {
      setFaceStatus('camera');
      setFaceMsg('❌ ' + (err.response?.data?.error || 'Face not recognized. Try again or use password.'));
    }
  };

  // ── RENDER ────────────────────────────────────────────────────
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 440 }}>

        {/* Logo */}
        <div className="auth-logo">
          <span className="emoji">⭐</span>
          <h1>Kids Reward System</h1>
          <p>Parent Portal – Sign in to manage your family</p>
        </div>

        {/* Tab buttons */}
        <div style={{
          display: 'flex', borderRadius: 12, overflow: 'hidden',
          border: '2px solid var(--border)', marginBottom: 24
        }}>
          <button onClick={() => setTab('password')} style={{
            flex: 1, padding: '12px 8px', border: 'none', cursor: 'pointer',
            fontWeight: 700, fontSize: '0.95rem', transition: 'all 0.2s',
            background: tab === 'password' ? 'var(--primary)' : 'transparent',
            color: tab === 'password' ? '#fff' : 'var(--text-light)'
          }}>
            🔒 Password
          </button>
          <button onClick={() => setTab('face')} style={{
            flex: 1, padding: '12px 8px', border: 'none', cursor: 'pointer',
            fontWeight: 700, fontSize: '0.95rem', transition: 'all 0.2s',
            background: tab === 'face' ? 'var(--primary)' : 'transparent',
            color: tab === 'face' ? '#fff' : 'var(--text-light)'
          }}>
            🤖 Face Login
          </button>
        </div>

        {/* Global error */}
        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

        {/* ── PASSWORD TAB ── */}
        {tab === 'password' && (
          <form onSubmit={handlePasswordLogin}>
            <div className="form-group">
              <label className="form-label">📧 Email Address</label>
              <input className="form-input" type="email" required placeholder="parent@email.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">🔒 Password</label>
              <input className="form-input" type="password" required placeholder="Your password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <button className="btn btn-primary btn-lg" type="submit"
              disabled={loading} style={{ width: '100%' }}>
              {loading ? '⏳ Signing in...' : '🚀 Sign In'}
            </button>
          </form>
        )}

        {/* ── FACE TAB ── */}
        {tab === 'face' && (
          <div>
            {/* Info box when idle */}
            {faceStatus === 'idle' && (
              <div style={{
                background: 'var(--purple-light)', borderRadius: 12,
                padding: 24, textAlign: 'center', marginBottom: 16
              }}>
                <div style={{ fontSize: '3.5rem', marginBottom: 12 }}>🤖</div>
                <p style={{ color: 'var(--text-light)', margin: 0, lineHeight: 1.6 }}>
                  Click the button below and look at your camera.<br />
                  <small>You must set up Face Login from the dashboard first.</small>
                </p>
              </div>
            )}

            {/* Camera preview */}
            {(faceStatus === 'camera' || faceStatus === 'scanning' || faceStatus === 'success') && (
              <div style={{
                position: 'relative', borderRadius: 16, overflow: 'hidden',
                background: '#000', marginBottom: 16,
                border: faceStatus === 'success'
                  ? '3px solid #43D39E'
                  : '3px solid var(--primary)'
              }}>
                <video ref={videoRef} style={{ width: '100%', display: 'block' }} muted playsInline />
                {/* Oval guide overlay */}
                <div style={{
                  position: 'absolute', top: '50%', left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '52%', height: '80%',
                  border: '3px dashed rgba(255,255,255,0.65)',
                  borderRadius: '50%', pointerEvents: 'none'
                }} />
                {/* Countdown */}
                {countdown && (
                  <div style={{
                    position: 'absolute', top: '50%', left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '5rem', fontWeight: 900, color: 'white',
                    textShadow: '0 0 25px #6C63FF', pointerEvents: 'none'
                  }}>
                    {countdown}
                  </div>
                )}
              </div>
            )}

            {/* Status message */}
            {faceMsg && (
              <div className={`alert ${
                faceStatus === 'success' ? 'alert-success'
                  : faceMsg.startsWith('❌') ? 'alert-error'
                  : 'alert-info'
              }`} style={{ marginBottom: 16 }}>
                {faceMsg}
              </div>
            )}

            {/* Buttons */}
            {faceStatus === 'idle' && (
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={startFaceLogin}>
                📷 Start Camera
              </button>
            )}
            {faceStatus === 'camera' && (
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={scanFace}>
                🤖 Scan My Face
              </button>
            )}
            {faceStatus === 'scanning' && (
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled>
                ⏳ {countdown ? `Scanning in ${countdown}...` : 'Checking face...'}
              </button>
            )}
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: 20, color: '#6B7280' }}>
          New here?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>Create account</Link>
        </div>
      </div>
    </div>
  );
}
