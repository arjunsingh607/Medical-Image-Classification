import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [clock, setClock] = useState('');
  const [dropdown, setDropdown] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const dropRef = useRef(null);

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const close = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropdown(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isAdmin = user.role === 'admin';
  const adminNav = [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/patients', label: 'Patients' },
    { to: '/admin/scans', label: 'Scans' },
    { to: '/admin/analytics', label: 'Analytics' },
  ];
  const patientNav = [
    { to: '/patient/dashboard', label: 'Dashboard' },
  ];
  const nav = isAdmin ? adminNav : patientNav;
  const initials = (user.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: 'var(--header-h)',
      background: 'rgba(2,8,23,0.85)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)', zIndex: 100,
      display: 'flex', alignItems: 'center', padding: '0 24px', gap: 24,
    }}>
      {/* Logo */}
      <Link to={isAdmin ? '/admin/dashboard' : '/patient/dashboard'} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 800, color: '#fff',
        }}>M</div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
          Medi<span style={{ color: 'var(--accent-cyan)' }}>Scan</span> AI
        </span>
      </Link>

      {/* Nav */}
      <nav style={{ display: 'flex', gap: 4, marginLeft: 32 }}>
        {nav.map(item => {
          const active = location.pathname === item.to;
          return (
            <Link key={item.to} to={item.to} style={{
              padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: '0.85rem',
              fontWeight: active ? 600 : 400, textDecoration: 'none',
              color: active ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              background: active ? 'var(--accent-cyan-glow)' : 'transparent',
              transition: 'all 200ms ease',
            }}>{item.label}</Link>
          );
        })}
      </nav>

      <div style={{ flex: 1 }} />

      {/* Clock */}
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{clock}</span>

      {/* User Dropdown */}
      <div ref={dropRef} style={{ position: 'relative' }}>
        <button onClick={() => setDropdown(!dropdown)} style={{
          display: 'flex', alignItems: 'center', gap: 10, background: 'transparent',
          border: '1px solid var(--border)', borderRadius: 'var(--radius-full)',
          padding: '6px 14px 6px 6px', cursor: 'pointer', color: 'var(--text-primary)',
          transition: 'border-color 200ms',
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, color: '#fff',
          }}>{initials}</div>
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{user.name || 'User'}</span>
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>▼</span>
        </button>

        {dropdown && (
          <div style={{
            position: 'absolute', top: '100%', right: 0, marginTop: 8, width: 200,
            background: 'var(--bg-glass-strong)', backdropFilter: 'blur(20px)',
            border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
            overflow: 'hidden', boxShadow: 'var(--shadow-lg)', zIndex: 200,
          }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {user.role}
            </div>
            <button onClick={logout} style={{
              display: 'block', width: '100%', textAlign: 'left', padding: '12px 16px',
              background: 'transparent', border: 'none', color: 'var(--accent-red)',
              cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'var(--font-body)',
            }}>
              Sign Out
            </button>
          </div>
        )}
      </div>

      {/* Bottom glow bar */}
      <div style={{
        position: 'absolute', bottom: -1, left: '20%', right: '20%', height: 1,
        background: 'linear-gradient(90deg, transparent, var(--accent-cyan), transparent)',
        opacity: 0.4,
      }} />
    </header>
  );
}
