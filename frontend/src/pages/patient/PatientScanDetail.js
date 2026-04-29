import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';

const API = 'http://localhost:5000/api';
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function PatientScanDetail() {
  const { id } = useParams();
  const [scan, setScan] = useState(null);

  useEffect(() => {
    axios.get(`${API}/patient/me/scans/${id}`, { headers: headers() })
      .then(r => {
        setScan(r.data.data);
        if (r.data.data.result_label === 'Normal') {
          setTimeout(() => {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#00FFB3', '#00E5CC', '#ffffff'] });
          }, 300);
        }
      }).catch(console.error);
  }, [id]);

  if (!scan) return <div style={{ padding: 32 }}><div className="skeleton" style={{ height: 400 }} /></div>;

  const isNormal = scan.result_label === 'Normal';

  return (
    <div className="page-enter" style={{ padding: 32, maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/patient/dashboard" className="btn-ghost" style={{ paddingLeft: 0, fontSize: '1rem' }}>← Back to Dashboard</Link>
      </div>

      <div className="grid-2-1" style={{ alignItems: 'flex-start', gap: 32 }}>
        {/* Left: Premium Image Viewer */}
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '70vh', minHeight: 500 }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
            <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>Interactive Scan Viewer</span>
            <span className="badge badge-neutral" style={{ background: 'rgba(255,255,255,0.05)' }}>ID: {scan.id}</span>
          </div>
          <div style={{ flex: 1, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            {scan.original_image_url ? (
              <img src={scan.original_image_url} alt="Scan" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            ) : (
              <div style={{ color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: '4rem', opacity: 0.5 }}>{scan.scan_type.includes('Ray') ? '🦴' : '🧠'}</span>
                <span style={{ fontSize: '1.1rem' }}>Image Processing...</span>
              </div>
            )}
            
            {/* Overlay Controls */}
            <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 12, background: 'rgba(10,22,40,0.8)', backdropFilter: 'blur(10px)', padding: '10px 16px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)' }}>
              <button className="btn-icon" style={{ border: 'none' }}>🔍</button>
              <button className="btn-icon" style={{ border: 'none' }}>🔄</button>
              <button className="btn-icon" style={{ border: 'none' }}>☀️</button>
              <div style={{ width: 1, background: 'var(--border-subtle)', margin: '0 4px' }} />
              <button className="btn-icon" style={{ border: 'none' }}>⛶</button>
            </div>
          </div>
        </div>

        {/* Right: AI Result & Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Patient-friendly Result Card */}
          <div className="glass-card" style={{ position: 'relative', overflow: 'hidden', border: `1px solid ${isNormal ? 'var(--accent-green)' : 'var(--accent-amber)'}` }}>
            <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 6, background: isNormal ? 'var(--accent-green)' : 'var(--accent-amber)' }} />
            
            <div style={{ paddingLeft: 12 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, marginBottom: 24 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
                  background: isNormal ? 'rgba(0,255,179,0.1)' : 'rgba(255,179,71,0.1)',
                  color: isNormal ? 'var(--accent-green)' : 'var(--accent-amber)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem'
                }}>{isNormal ? '🛡️' : '⚠️'}</div>
                <div>
                  <h3 style={{ fontSize: '1.4rem', color: isNormal ? 'var(--accent-green)' : 'var(--accent-amber)', marginBottom: 4 }}>
                    {isNormal ? "Great news!" : "Review Recommended"}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.4 }}>
                    {isNormal 
                      ? "The AI model did not detect any significant abnormalities. A radiologist will verify this soon." 
                      : "The AI detected potential anomalies that require review. Your doctor will provide a full assessment."}
                  </p>
                </div>
              </div>

              {/* Condition Breakdown */}
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: 20, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>AI Confidence</span>
                  <span className="mono" style={{ fontWeight: 600 }}>{scan.confidence_score?.toFixed(1) || 0}%</span>
                </div>
                <div style={{ height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${scan.confidence_score}%`, background: isNormal ? 'var(--accent-green)' : 'var(--accent-amber)', borderRadius: 'var(--radius-full)' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: 20 }}>Scan Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 12 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Modality</span>
                <span style={{ fontWeight: 500 }}>{scan.scan_type}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: 12 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Date Uploaded</span>
                <span className="mono">{new Date(scan.created_at).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Medical Review</span>
                <span className={`badge ${scan.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>{scan.status === 'completed' ? 'Reviewed' : 'Pending'}</span>
              </div>
            </div>
          </div>

          {scan.notes ? (
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👨‍⚕️</div>
                <h3 style={{ fontSize: '1.1rem' }}>Doctor's Assessment</h3>
              </div>
              <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.6, background: 'rgba(0,0,0,0.2)', padding: 16, borderRadius: 'var(--radius-sm)' }}>
                {scan.notes}
              </p>
            </div>
          ) : (
            <div className="glass-card" style={{ textAlign: 'center', padding: '32px 20px' }}>
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>⏳</div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Awaiting Doctor's Review</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>We'll notify you as soon as the medical team completes their assessment.</p>
            </div>
          )}
          
          <button className="btn-primary w-full" style={{ padding: 16, fontSize: '1rem' }}>
            📥 Download Official Report (PDF)
          </button>
        </div>
      </div>
    </div>
  );
}
