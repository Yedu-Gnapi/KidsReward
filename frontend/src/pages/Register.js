import React, { useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import faceApi from '../utils/faceApi';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('form'); // 'form' | 'face'
  const [savedAuth, setSavedAuth] = useState(null); // token + user from register API
  const { loginParent } = useAuth();
  const navigate = useNavigate();

  // Face capture state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [faceStatus, setFaceStatus] = useState('idle'); // idle | camera | capturing | done
  const [faceMsg, setFaceMsg] = useState('');
  const [countdown, setCountdown] = useState(null);

  // ── STEP 1: Create account ────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError("Passwords don't match!"); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true); setError('');
    try {
      const res = await api.post('/auth/register', {
        name: form.name, email: form.email, password: form.password
      });
      setSavedAuth(res.data); // save token + user for after face setup
      setStep('face');        // move to face setup step
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  // ── STEP 2: Face capture helpers ──────────────────────────────
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    setFaceMsg('');
    setFaceStatus('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setFaceMsg('Position your face in the oval and click Capture.');
    } catch (err) {
      setFaceStatus('idle');
      setFaceMsg('❌ Camera denied. Please allow camera access and try again.');
    }
  };

  const capturePhoto = () => {
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.9);
  };

  const captureFace = async () => {
    setFaceStatus('capturing');
    for (let c = 3; c >= 1; c--) {
      setCountdown(c);
      await new Promise(r => setTimeout(r, 800));
    }
    setCountdown(null);
    setFaceMsg('📡 Saving your face...');
    try {
      const imageBase64 = capturePhoto();
      await faceApi.post('/encode', {
        image: imageBase64,
        email: form.email
      });
      stopCamera();
      setFaceStatus('done');
      setFaceMsg('✅ Face saved! Redirecting to your dashboard...');
      setTimeout(() => {
        loginParent(savedAuth.token, savedAuth.user);
        navigate('/dashboard');
      }, 1200);
    } catch (err) {
      setFaceStatus('camera');
      setFaceMsg('❌ ' + (err.response?.data?.error || 'Could not save face. Try again.'));
    }
  };

  const skipFaceSetup = () => {
    stopCamera();
    loginParent(savedAuth.token, savedAuth.user);
    navigate('/dashboard');
  };

  // ── RENDER ────────────────────────────────────────────────────
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 460 }}>

        {/* STEP 1 — Registration form */}
        {step === 'form' && (
          <>
            <div className="auth-logo">
              <span className="emoji">🏠</span>
              <h1>Create Account</h1>
              <p>Join Kids Reward System as a Parent</p>
            </div>

            {/* Step indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>1</div>
              <div style={{ flex: 1, height: 3, background: 'var(--border)', borderRadius: 4 }} />
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--border)', color: 'var(--text-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>2</div>
            </div>

            {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label className="form-label">👤 Your Name</label>
                <input className="form-input" type="text" required placeholder="Mom / Dad's name"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">📧 Email</label>
                <input className="form-input" type="email" required placeholder="your@email.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">🔒 Password</label>
                <input className="form-input" type="password" required placeholder="Min 6 characters"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">🔒 Confirm Password</label>
                <input className="form-input" type="password" required placeholder="Repeat password"
                  value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} />
              </div>
              <button className="btn btn-primary btn-lg" type="submit"
                disabled={loading} style={{ width: '100%' }}>
                {loading ? '⏳ Creating account...' : '➡️ Next: Setup Face Login'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 20, color: '#6B7280' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign in</Link>
            </div>
          </>
        )}

        {/* STEP 2 — Face capture */}
        {step === 'face' && (
          <>
            <div className="auth-logo">
              <span className="emoji">🤖</span>
              <h1>Setup Face Login</h1>
              <p>Hi <strong>{savedAuth?.user?.name}</strong>! Register your face (optional)</p>
            </div>

            {/* Step indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#43D39E', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>✓</div>
              <div style={{ flex: 1, height: 3, background: 'var(--primary)', borderRadius: 4 }} />
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>2</div>
            </div>

            {/* Idle info box */}
            {faceStatus === 'idle' && (
              <div style={{ background: 'var(--purple-light)', borderRadius: 12, padding: 20, marginBottom: 16, textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: 8 }}>🤖</div>
                <p style={{ color: 'var(--text-light)', margin: 0 }}>
                  Capture your face once so you can log in by just looking at the camera next time.
                </p>
              </div>
            )}

            {/* Camera preview */}
            {(faceStatus === 'camera' || faceStatus === 'capturing' || faceStatus === 'done') && (
              <div style={{
                position: 'relative', borderRadius: 16, overflow: 'hidden',
                background: '#000', marginBottom: 16,
                border: faceStatus === 'done' ? '3px solid #43D39E' : '3px solid var(--primary)'
              }}>
                <video ref={videoRef} style={{ width: '100%', display: 'block' }} muted playsInline />
                <div style={{
                  position: 'absolute', top: '50%', left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '52%', height: '80%',
                  border: '3px dashed rgba(255,255,255,0.65)',
                  borderRadius: '50%', pointerEvents: 'none'
                }} />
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
              <div className={`alert ${faceStatus === 'done' ? 'alert-success' : faceMsg.startsWith('❌') ? 'alert-error' : 'alert-info'}`}
                style={{ marginBottom: 16 }}>
                {faceMsg}
              </div>
            )}

            {/* Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {faceStatus === 'idle' && (
                <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={startCamera}>
                  📷 Start Camera
                </button>
              )}
              {faceStatus === 'camera' && (
                <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={captureFace}>
                  🤖 Capture My Face
                </button>
              )}
              {faceStatus === 'capturing' && (
                <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled>
                  ⏳ {countdown ? `Capturing in ${countdown}...` : 'Saving...'}
                </button>
              )}
              {(faceStatus === 'idle' || faceStatus === 'camera') && (
                <button className="btn btn-outline" style={{ width: '100%' }} onClick={skipFaceSetup}>
                  Skip for now → Go to Dashboard
                </button>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  );
}
