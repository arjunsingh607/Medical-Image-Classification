import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const items = [
  { to: '/admin/dashboard', icon: '◈', label: 'Dashboard' },
  { to: '/admin/patients', icon: '♥', label: 'Patients' },
  { to: '/admin/scans', icon: '◎', label: 'Scans' },
  { to: '/admin/analytics', icon: '◆', label: 'Analytics' },
];

export default function Sidebar({ collapsed, onToggle }) {
  const location = useLocation();
  const w = collapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)';

  return (
    <aside style={{
      position: 'fixed', top: 'var(--header-h)', left: 0, bottom: 0,
      width: w, background: 'rgba(2,8,23,0.9)', backdropFilter: 'blur(20px)',
      borderRight: '1px solid var(--border)', transition: 'width 300ms ease',
      display: 'flex', flexDirection: 'column', zIndex: 90, overflowX: 'hidden',
    }}>
      <button onClick={onToggle} style={{
        margin: '16px auto', width: 36, height: 36, borderRadius: 'var(--radius-sm)',
        background: 'transparent', border: '1px solid var(--border)',
        color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 14,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 200ms',
      }}>{collapsed ? '▸' : '◂'}</button>

      <nav style={{ flex: 1, padding: '8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {items.map(item => {
          const active = location.pathname === item.to;
          return (
            <Link key={item.to} to={item.to} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: collapsed ? '12px 0' : '12px 16px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius: 'var(--radius-sm)', textDecoration: 'none',
              fontSize: '0.9rem', fontWeight: active ? 600 : 400,
              color: active ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              background: active ? 'var(--accent-cyan-glow)' : 'transparent',
              borderLeft: active ? '3px solid var(--accent-cyan)' : '3px solid transparent',
              transition: 'all 200ms', whiteSpace: 'nowrap',
            }}>
              <span style={{ fontSize: '1.1rem', width: 24, textAlign: 'center' }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Status */}
      <div style={{
        padding: collapsed ? '16px 8px' : '16px',
        borderTop: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 8,
        justifyContent: collapsed ? 'center' : 'flex-start',
      }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-green)', boxShadow: '0 0 8px var(--accent-green)' }} />
        {!collapsed && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>API Online</span>}
      </div>
    </aside>
  );
}
