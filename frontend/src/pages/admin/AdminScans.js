import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useToast } from '../../components/Toast';

const API = 'http://localhost:5000/api';
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function AdminScans() {
  const [scans, setScans] = useState(null);
  const [filter, setFilter] = useState('all');
  const [reviewing, setReviewing] = useState(null);
  const [notes, setNotes] = useState('');
  const toast = useToast();

  const load = () => {
    axios.get(`${API}/admin/scans`, { headers: headers() })
      .then(r => setScans(r.data.data)).catch(console.error);
  };
  useEffect(load, []);

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await axios.patch(`${API}/admin/scans/${reviewing.id}/review`, { notes }, { headers: headers() });
      toast('Scan reviewed successfully', 'success');
      setReviewing(null);
      load();
    } catch (err) {
      toast('Failed to save review', 'error');
    }
  };

  const filtered = (scans || []).filter(s => {
    if (filter === 'pending') return s.status === 'pending' || s.status === 'processing';
    if (filter === 'completed') return s.status === 'completed';
    return true;
  });

  if (!scans) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="skeleton skeleton-title" />
      <div className="grid-3">{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 180 }} />)}</div>
    </div>
  );

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 60 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>Scan Queue</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>{filtered.length} scans found</p>
        </div>
        <div style={{ display: 'flex', gap: 8, background: 'rgba(0,0,0,0.3)', padding: 4, borderRadius: 'var(--radius-full)', border: '1px solid var(--border)' }}>
          {['all', 'pending', 'completed'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '6px 16px', borderRadius: 'var(--radius-full)', border: 'none',
              background: filter === f ? 'var(--accent-cyan)' : 'transparent',
              color: filter === f ? 'var(--bg-primary)' : 'var(--text-secondary)',
              cursor: 'pointer', fontWeight: filter === f ? 600 : 400,
              textTransform: 'capitalize', fontSize: '0.85rem', transition: 'all 200ms',
            }}>{f}</button>
          ))}
        </div>
      </div>

      <div className="grid-3">
        {filtered.map(s => (
          <div key={s.id} className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <span className="badge badge-neutral" style={{ background: 'rgba(255,255,255,0.05)' }}>{s.scan_type}</span>
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(s.created_at).toLocaleDateString()}</span>
            </div>
            
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: 4 }}>{s.patient_name}</div>
              <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 16 }}>ID: {s.id}</div>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.2)', padding: '10px 14px', borderRadius: 'var(--radius-sm)' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 2 }}>AI Result</div>
                  <div className={s.result_label === 'Normal' ? 'text-green' : 'text-red'} style={{ fontWeight: 600 }}>{s.result_label || 'Pending'}</div>
                </div>
                <div className="conf-ring" style={{ border: `3px solid ${s.result_label === 'Normal' ? 'var(--accent-green)' : 'var(--accent-red)'}` }}>
                  {s.confidence_score ? Math.round(s.confidence_score) : 0}%
                </div>
              </div>
            </div>

            <button
              onClick={() => { setReviewing(s); setNotes(s.notes || ''); }}
              className={s.status === 'completed' ? "btn-secondary w-full mt-16" : "btn-primary w-full mt-16"}
            >
              {s.status === 'completed' ? 'View Notes' : 'Review Scan'}
            </button>
          </div>
        ))}
      </div>

      {/* Review Modal */}
      {reviewing && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          animation: 'pageIn 0.3s ease both', padding: 24,
        }}>
          <div className="glass-card-static" style={{ width: '100%', maxWidth: 800, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem' }}>Review Scan: {reviewing.patient_name}</h2>
              <button onClick={() => setReviewing(null)} className="btn-icon">✕</button>
            </div>
            
            <div style={{ display: 'flex', flex: 1, minHeight: 400, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 300, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid var(--border)' }}>
                {/* Dummy image since we don't have real URLs */}
                <div style={{ color: 'var(--text-muted)' }}>[ Scan Image Placeholder ]</div>
              </div>
              <div style={{ flex: 1, minWidth: 300, padding: 24, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                  <div><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Prediction</div><div style={{ fontSize: '1.2rem', fontWeight: 600, color: reviewing.result_label === 'Normal' ? 'var(--accent-green)' : 'var(--accent-red)' }}>{reviewing.result_label}</div></div>
                  <div style={{ textAlign: 'right' }}><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Confidence</div><div className="mono" style={{ fontSize: '1.2rem', fontWeight: 600 }}>{reviewing.confidence_score?.toFixed(1)}%</div></div>
                </div>
                
                <form onSubmit={handleReview} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <label>Doctor's Notes</label>
                  <textarea
                    className="input-field"
                    style={{ flex: 1, minHeight: 120, resize: 'none' }}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Enter clinical observations..."
                  />
                  <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                    <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setReviewing(null)}>Cancel</button>
                    <button type="submit" className="btn-primary" style={{ flex: 1 }}>{reviewing.status === 'completed' ? 'Update Notes' : 'Mark Reviewed'}</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
