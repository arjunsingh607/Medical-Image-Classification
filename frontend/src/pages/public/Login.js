import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000/api';

const stats = [
  { value: '50,000+', label: 'Scans Analyzed' },
  { value: '99.2%', label: 'Accuracy Rate' },
  { value: 'HIPAA', label: 'Compliant' },
];

export default function Login() {
  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState('admin@radiology.ai');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user && localStorage.getItem('token')) {
      navigate(`/${user.role}/dashboard`);
    }
  }, [navigate]);

  const switchRole = (r) => {
    setRole(r);
    setError('');
    if (r === 'admin') { setEmail('admin@radiology.ai'); setPassword('Admin@123'); }
    else { setEmail('patient1@radiology.ai'); setPassword('Patient@123'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.data.user));
        navigate(`/${res.data.data.user.role}/dashboard`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* LEFT — Hero */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        alignItems: 'center', padding: 48, position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #020817 0%, #0D1B2A 50%, #0a1628 100%)',
      }}>
        {/* Animated circles */}
        <div style={{
          position: 'absolute', width: 400, height: 400, borderRadius: '50%',
          border: '1px solid rgba(0,212,255,0.1)', top: '10%', left: '-10%',
          animation: 'spin 30s linear infinite',
        }} />
        <div style={{
          position: 'absolute', width: 300, height: 300, borderRadius: '50%',
          border: '1px solid rgba(123,97,255,0.08)', bottom: '15%', right: '-5%',
          animation: 'spin 25s linear infinite reverse',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

        {/* Brain / Scan icon */}
        <div style={{
          width: 120, height: 120, borderRadius: '50%', marginBottom: 40,
          background: 'radial-gradient(circle, rgba(0,212,255,0.15), transparent 70%)',
          border: '2px solid rgba(0,212,255,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 48, animation: 'float 4s ease-in-out infinite',
          boxShadow: '0 0 60px rgba(0,212,255,0.1)',
        }}>🧠</div>
        <style>{`@keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }`}</style>

        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: 800,
          textAlign: 'center', marginBottom: 12, lineHeight: 1.1,
        }}>
          Next-Gen<br /><span style={{ color: 'var(--accent-cyan)' }}>Medical AI</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', maxWidth: 360, marginBottom: 40, fontSize: '0.95rem' }}>
          Advanced radiological image classification powered by deep learning. Instant, accurate, and secure.
        </p>

        {/* Stat cards */}
        <div style={{ display: 'flex', gap: 16 }}>
          {stats.map((s, i) => (
            <div key={i} style={{
              padding: '16px 20px', borderRadius: 'var(--radius-md)',
              background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.1)',
              textAlign: 'center', minWidth: 110,
            }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--accent-cyan)' }}>{s.value}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — Form */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 48, background: 'var(--bg-secondary)',
      }}>
        <div style={{
          width: '100%', maxWidth: 420,
          animation: shake ? 'shakeX 0.5s ease' : undefined,
        }}>
          <style>{`@keyframes shakeX { 0%,100% { transform: translateX(0); } 20%,60% { transform: translateX(-8px); } 40%,80% { transform: translateX(8px); } }`}</style>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: 8 }}>Welcome Back</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: '0.95rem' }}>Sign in to access the platform</p>

          {/* Role toggle */}
          <div style={{
            display: 'flex', background: 'rgba(0,0,0,0.3)', borderRadius: 'var(--radius-full)',
            padding: 4, marginBottom: 28, border: '1px solid var(--border)',
          }}>
            {['admin', 'patient'].map(r => (
              <button key={r} onClick={() => switchRole(r)} style={{
                flex: 1, padding: '10px 0', borderRadius: 'var(--radius-full)',
                border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
                fontFamily: 'var(--font-body)', textTransform: 'capitalize',
                background: role === r ? 'var(--accent-cyan)' : 'transparent',
                color: role === r ? 'var(--bg-primary)' : 'var(--text-secondary)',
                transition: 'all 300ms ease',
              }}>{r}</button>
            ))}
          </div>

          {error && (
            <div style={{
              padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: 20,
              background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.2)',
              color: 'var(--accent-red)', fontSize: '0.85rem',
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <label>Email</label>
            <input className="input-field" type="email" value={email}
              onChange={e => setEmail(e.target.value)} required placeholder="doctor@hospital.ai" />

            <label>Password</label>
            <input className="input-field" type="password" value={password}
              onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />

            <button className="btn-primary w-full" type="submit" disabled={loading}
              style={{ marginTop: 24, height: 48 }}>
              {loading ? '◌ Authenticating...' : '→ Access Platform'}
            </button>
          </form>

          <p style={{ marginTop: 24, textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            New patient? <Link to="/register" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
