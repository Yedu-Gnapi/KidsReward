import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import faceApi from '../utils/faceApi';
import Sidebar from '../components/Sidebar';

export default function FaceSetup() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [status, setStatus] = useState('idle'); // idle | camera | capturing | success | error
  const [message, setMessage] = useState('');
  const [hasFace, setHasFace] = useState(false);
  const [countdown, setCountdown] = useState(null);

  // On page load - check if face already saved
  useEffect(() => {
    checkFaceStatus();
    return () => stopCamera();
  }, []);

  const checkFaceStatus = async () => {
    try {
      const res = await faceApi.post('/status', { email: user.email });
      setHasFace(res.data.has_face);
    } catch (e) {}
  };

  const startCamera = async () => {
    setMessage('');
    setStatus('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    } catch (err) {
      setStatus('error');
      setMessage('❌ Camera access was denied. Please click Allow when the browser asks for camera permission, then try again.');
    }
  };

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

  const captureAndSave = async () => {
    setStatus('capturing');
    // Countdown 3..2..1
    for (let c = 3; c >= 1; c--) {
      setCountdown(c);
      await new Promise(r => setTimeout(r, 800));
    }
    setCountdown(null);
    setMessage('📡 Sending to face recognition service...');

    try {
      const imageBase64 = capturePhoto();
      await faceApi.post('/encode', {
        image: imageBase64,
        email: user.email
      });
      stopCamera();
      setHasFace(true);
      setStatus('success');
      setMessage('✅ Your face has been saved! You can now use Face Login on the login page.');
    } catch (err) {
      setStatus('camera');
      setMessage('❌ ' + (err.response?.data?.error || 'Could not save face. Please try again.'));
    }
  };

  const removeFace = async () => {
    if (!window.confirm('Are you sure you want to remove your face login data?')) return;
    try {
      await faceApi.post('/remove', { email: user.email });
      setHasFace(false);
      setStatus('idle');
      setMessage('Face data has been removed.');
    } catch (err) {
      setMessage('❌ Error removing face data.');
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">🤖 Face Login Setup</h1>
            <p className="page-subtitle">Register your face to enable one-look login</p>
          </div>
        </div>

        <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>

          {/* Current status banner */}
          {hasFace && status !== 'success' && (
            <div className="alert alert-success" style={{ marginBottom: 20 }}>
              ✅ Face login is <strong>active</strong> on your account. You can update or remove it below.
            </div>
          )}
          {!hasFace && status === 'idle' && (
            <div className="alert" style={{ background: '#FFF7ED', border: '1px solid #FED7AA', color: '#92400E', marginBottom: 20 }}>
              ⚠️ Face login is <strong>not set up yet</strong>. Click Start Camera to register your face.
            </div>
          )}

          {/* How it works box */}
          <div style={{ background: 'var(--purple-light)', borderRadius: 12, padding: 20, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 8 }}>📋 How it works</h3>
            <ol style={{ paddingLeft: 20, lineHeight: 2.2, color: 'var(--text-light)', margin: 0 }}>
              <li>Click <strong>Start Camera</strong> below</li>
              <li>Look straight at the camera</li>
              <li>Click <strong>Capture My Face</strong></li>
              <li>Done! Next time just click <strong>Face Login</strong> on the login page</li>
            </ol>
          </div>

          {/* Camera preview */}
          {(status === 'camera' || status === 'capturing') && (
            <div style={{
              position: 'relative', borderRadius: 16, overflow: 'hidden',
              background: '#000', marginBottom: 20,
              border: '3px solid var(--primary)'
            }}>
              <video ref={videoRef} style={{ width: '100%', display: 'block' }} muted playsInline />
              {/* Oval face guide */}
              <div style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '50%', height: '78%',
                border: '3px dashed rgba(255,255,255,0.7)',
                borderRadius: '50%', pointerEvents: 'none'
              }} />
              {/* Countdown number */}
              {countdown && (
                <div style={{
                  position: 'absolute', top: '50%', left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: '6rem', fontWeight: 900, color: 'white',
                  textShadow: '0 0 30px #6C63FF',
                  pointerEvents: 'none'
                }}>
                  {countdown}
                </div>
              )}
            </div>
          )}

          {/* Message area */}
          {message && (
            <div className={`alert ${status === 'success' ? 'alert-success' : status === 'error' ? 'alert-error' : 'alert-info'}`}
              style={{ marginBottom: 16 }}>
              {message}
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(status === 'idle' || status === 'error') && (
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={startCamera}>
                📷 Start Camera
              </button>
            )}
            {status === 'camera' && (
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={captureAndSave}>
                🤖 Capture My Face
              </button>
            )}
            {status === 'capturing' && (
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled>
                ⏳ {countdown ? `Capturing in ${countdown}...` : 'Processing...'}
              </button>
            )}
            {status === 'success' && (
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={startCamera}>
                🔄 Re-capture My Face
              </button>
            )}
            {hasFace && status !== 'capturing' && (
              <button className="btn btn-danger" style={{ width: '100%' }} onClick={removeFace}>
                🗑️ Remove Face Data
              </button>
            )}
            <button className="btn btn-outline" style={{ width: '100%' }}
              onClick={() => { stopCamera(); navigate('/dashboard'); }}>
              ← Back to Dashboard
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
