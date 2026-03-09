import React, { useEffect, useRef } from 'react';

// Pure CSS/JS confetti - no extra libraries needed
export default function ConfettiCelebration({ show, onClose }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    if (!show) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const COLORS = ['#6C63FF','#FF6584','#FFB347','#43D39E','#4FC3F7','#FF4444','#FFDD00','#FF69B4'];
    const EMOJIS = ['🎉','⭐','🌟','🏆','🎊','✨','🥳','💫'];

    // Create 120 particles
    particlesRef.current = Array.from({ length: 120 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 200,
      vx: (Math.random() - 0.5) * 6,
      vy: 2 + Math.random() * 5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      emoji: i < 20 ? EMOJIS[Math.floor(Math.random() * EMOJIS.length)] : null,
      size: 8 + Math.random() * 12,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
      opacity: 1,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let allGone = true;
      particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12; // gravity
        p.vx *= 0.99;
        p.rotation += p.rotSpeed;
        if (p.y < canvas.height + 30) allGone = false;
        if (p.y > canvas.height - 100) p.opacity = Math.max(0, p.opacity - 0.03);

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);

        if (p.emoji) {
          ctx.font = `${p.size * 1.8}px serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.emoji, 0, 0);
        } else if (p.shape === 'rect') {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      if (!allGone) {
        animRef.current = requestAnimationFrame(animate);
      }
    };

    animRef.current = requestAnimationFrame(animate);

    // Auto-close after 4 seconds
    const timer = setTimeout(() => { onClose && onClose(); }, 4000);

    return () => {
      cancelAnimationFrame(animRef.current);
      clearTimeout(timer);
    };
  }, [show]);

  if (!show) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
      }}
    >
      {/* Confetti canvas */}
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />

      {/* Center celebration card */}
      <div style={{
        position: 'relative', zIndex: 10,
        background: 'white',
        borderRadius: 28,
        padding: '40px 56px',
        textAlign: 'center',
        boxShadow: '0 20px 80px rgba(108,99,255,0.35)',
        animation: 'popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        fontFamily: "'Baloo 2', cursive",
      }}>
        <div style={{ fontSize: '5rem', marginBottom: 12, animation: 'bounce 0.6s infinite alternate' }}>🎉</div>
        <h2 style={{ fontSize: '2rem', color: '#6C63FF', marginBottom: 8 }}>Amazing Job!</h2>
        <p style={{ color: '#6B7280', fontSize: '1.1rem', marginBottom: 16 }}>
          Task submitted! Waiting for Mom/Dad to approve 🌟
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', fontSize: '2rem' }}>
          {'🌟⭐💫✨🎊🏆'.split('').map((e, i) => (
            <span key={i} style={{ animation: `bounce 0.5s ${i * 0.1}s infinite alternate` }}>{e}</span>
          ))}
        </div>
        <div style={{ color: '#9CA3AF', fontSize: '0.82rem', marginTop: 20 }}>Tap anywhere to close</div>
      </div>

      <style>{`
        @keyframes popIn {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes bounce {
          from { transform: translateY(0); }
          to { transform: translateY(-10px); }
        }
        @keyframes shine {
          from { left: -100%; }
          to { left: 200%; }
        }
      `}</style>
    </div>
  );
}
