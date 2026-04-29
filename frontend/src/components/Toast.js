import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastCtx = createContext();
export const useToast = () => useContext(ToastCtx);

const COLORS = {
  success: { bg: 'rgba(0,255,179,0.1)', border: 'var(--accent-green)', color: 'var(--accent-green)', icon: '✓' },
  error:   { bg: 'rgba(255,77,109,0.1)', border: 'var(--accent-red)', color: 'var(--accent-red)', icon: '✕' },
  warning: { bg: 'rgba(255,184,0,0.1)', border: 'var(--accent-amber)', color: 'var(--accent-amber)', icon: '!' },
  info:    { bg: 'var(--accent-cyan-glow)', border: 'var(--accent-cyan)', color: 'var(--accent-cyan)', icon: 'ℹ' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t.slice(-2), { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  return (
    <ToastCtx.Provider value={addToast}>
      {children}
      <div style={{ position: 'fixed', top: 80, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {toasts.map(t => {
          const s = COLORS[t.type] || COLORS.info;
          return (
            <div key={t.id} style={{
              padding: '14px 20px', minWidth: 300, borderRadius: 'var(--radius-md)',
              background: s.bg, border: `1px solid ${s.border}`,
              backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', gap: 12,
              animation: 'pageIn 0.3s ease both', boxShadow: `0 0 20px ${s.bg}`,
            }}>
              <span style={{ fontSize: '1.1rem', color: s.color, fontWeight: 700 }}>{s.icon}</span>
              <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{t.message}</span>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
