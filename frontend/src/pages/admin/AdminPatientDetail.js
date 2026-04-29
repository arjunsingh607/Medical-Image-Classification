import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000/api';
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function AdminPatientDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`${API}/admin/patients/${id}`, { headers: headers() })
      .then(r => setData(r.data.data)).catch(console.error);
  }, [id]);

  if (!data) return <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}><div className="skeleton" style={{ height: 200 }} /><div className="skeleton" style={{ height: 300 }} /></div>;

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Link to="/admin/patients" className="btn-ghost" style={{ alignSelf: 'flex-start' }}>← Back to Patients</Link>

      {/* Profile Banner */}
      <div className="glass-card-static" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(123,97,255,0.1))' }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 20, paddingTop: 24 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 800, color: '#fff', border: '3px solid var(--bg-card)',
          }}>{(data.name || '?')[0]}</div>
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: 4 }}>{data.name}</h1>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <span className="badge badge-info">ID: {data.id}</span>
              <span className="badge badge-neutral">{data.gender || 'N/A'}</span>
              <span className="badge badge-neutral">{data.email}</span>
            </div>
          </div>
        </div>

        <div className="grid-4" style={{ marginTop: 24 }}>
          <div><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>DOB</span><div style={{ fontWeight: 600, marginTop: 4 }}>{data.date_of_birth || '—'}</div></div>
          <div><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Phone</span><div style={{ fontWeight: 600, marginTop: 4 }}>{data.phone || '—'}</div></div>
          <div><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Address</span><div style={{ fontWeight: 600, marginTop: 4 }}>{data.address || '—'}</div></div>
          <div><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total Scans</span><div style={{ fontWeight: 600, marginTop: 4, color: 'var(--accent-cyan)' }}>{data.scans?.length || 0}</div></div>
        </div>
      </div>

      {/* Scan History */}
      <div className="glass-card-static">
        <h3 style={{ marginBottom: 16 }}>Scan History</h3>
        {(!data.scans || data.scans.length === 0) ? (
          <p style={{ color: 'var(--text-muted)' }}>No scans recorded</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data.scans.map(s => (
              <div key={s.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 18px', borderRadius: 'var(--radius-md)',
                background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-subtle)',
                flexWrap: 'wrap', gap: 12,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.status === 'completed' ? 'var(--accent-green)' : 'var(--accent-amber)' }} />
                  <div>
                    <div style={{ fontWeight: 500 }}>{s.scan_type}</div>
                    <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Scan #{s.id} · {new Date(s.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {s.result_label && (
                    <span className={`badge ${s.result_label === 'Normal' ? 'badge-success' : 'badge-danger'}`}>{s.result_label}</span>
                  )}
                  {s.confidence_score && (
                    <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{s.confidence_score.toFixed(1)}%</span>
                  )}
                  <span className={`badge ${s.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>{s.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
