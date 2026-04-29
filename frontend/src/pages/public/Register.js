import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000/api';

export default function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', dob: '', gender: 'Male', phone: '', address: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k, v) => setForm({ ...form, [k]: v });

  const next = () => { setError(''); setStep(s => Math.min(s + 1, 3)); };
  const back = () => { setError(''); setStep(s => Math.max(s - 1, 1)); };

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/register`, form);
      if (res.data.success) navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  const progressPct = ((step - 1) / 2) * 100;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 24 }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: 480, padding: 40 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 4 }}>Patient Registration</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>Step {step} of 3</p>

        {/* Progress bar */}
        <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', marginBottom: 28, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progressPct}%`, background: 'var(--accent-cyan)', borderRadius: 'var(--radius-full)', transition: 'width 400ms ease' }} />
        </div>

        {error && (
          <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', marginBottom: 16, background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.2)', color: 'var(--accent-red)', fontSize: '0.85rem' }}>{error}</div>
        )}

        <form onSubmit={submit}>
          {step === 1 && (<>
            <label>Full Name</label>
            <input className="input-field" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="John Doe" />
            <label>Email</label>
            <input className="input-field" type="email" value={form.email} onChange={e => set('email', e.target.value)} required placeholder="patient@email.com" />
            <label>Date of Birth</label>
            <input className="input-field" type="date" value={form.dob} onChange={e => set('dob', e.target.value)} />
            <label>Gender</label>
            <select className="input-field" value={form.gender} onChange={e => set('gender', e.target.value)}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
            <button type="button" className="btn-primary w-full" style={{ marginTop: 24 }} onClick={next}>Continue →</button>
          </>)}

          {step === 2 && (<>
            <label>Phone</label>
            <input className="input-field" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 555 000 1234" />
            <label>Address</label>
            <input className="input-field" value={form.address} onChange={e => set('address', e.target.value)} placeholder="123 Main St" />
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={back}>← Back</button>
              <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={next}>Continue →</button>
            </div>
          </>)}

          {step === 3 && (<>
            <label>Password</label>
            <input className="input-field" type="password" value={form.password} onChange={e => set('password', e.target.value)} required placeholder="Min 6 characters" />
            {/* Strength bar */}
            <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', marginTop: 8, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 'var(--radius-full)', transition: 'all 300ms',
                width: form.password.length < 6 ? '33%' : form.password.length < 10 ? '66%' : '100%',
                background: form.password.length < 6 ? 'var(--accent-red)' : form.password.length < 10 ? 'var(--accent-amber)' : 'var(--accent-green)',
              }} />
            </div>
            <label>Confirm Password</label>
            <input className="input-field" type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)} required placeholder="Re-enter password" />
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={back}>← Back</button>
              <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={loading}>
                {loading ? '◌ Creating...' : '✓ Create Account'}
              </button>
            </div>
          </>)}
        </form>

        <p style={{ marginTop: 24, textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Already registered? <Link to="/login" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
