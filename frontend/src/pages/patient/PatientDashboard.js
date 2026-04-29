import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useToast } from '../../components/Toast';

const API = 'http://localhost:5000/api';
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function PatientDashboard() {
  const [scans, setScans] = useState(null);
  const [file, setFile] = useState(null);
  const [type, setType] = useState('X-Ray');
  const [region, setRegion] = useState('Chest');
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [reveal, setReveal] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const toast = useToast();
  const fileInputRef = useRef(null);

  const load = () => {
    axios.get(`${API}/patient/me/scans`, { headers: headers() })
      .then(r => setScans(r.data.data)).catch(console.error);
  };
  useEffect(load, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) { toast('Please select an image', 'warning'); return; }
    
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('scan_type', type);
    fd.append('region', region);
    
    // Simulate multi-stage upload for dramatic effect
    setTimeout(() => {
      setUploading(false);
      setProcessing(true);
    }, 1500);

    try {
      const res = await axios.post(`${API}/patient/upload`, fd, { headers: { ...headers(), 'Content-Type': 'multipart/form-data' } });
      setTimeout(() => {
        setProcessing(false);
        setReveal(res.data.data);
        load();
      }, 3500);
    } catch (err) {
      setProcessing(false);
      setUploading(false);
      toast('Upload failed', 'error');
    }
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning ☀️';
    if (h < 17) return 'Good afternoon 🌤️';
    return 'Good evening 🌙';
  };

  if (!scans) return <div style={{ padding: 32 }}><div className="skeleton skeleton-title" /><div className="skeleton" style={{ height: 200, marginTop: 32 }} /></div>;

  const normalScans = scans.filter(s => s.result_label === 'Normal').length;
  const healthScore = scans.length > 0 ? Math.round((normalScans / scans.length) * 100) : 100;
  const orbColor = healthScore > 80 ? 'var(--accent-green)' : healthScore > 50 ? 'var(--accent-amber)' : 'var(--accent-red)';

  return (
    <div className="page-enter" style={{ padding: 32, maxWidth: 1000, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 40 }}>
      {/* Hero Greeting */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 32 }}>
        <div>
          <h1 style={{ fontSize: '2.4rem', marginBottom: 8 }}>{greeting()}, <span className="text-cyan">{user.name.split(' ')[0]}</span></h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Your health is looking great this week. Stay consistent!</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>Health Score</div>
            <div style={{ color: orbColor, fontWeight: 700 }}>Excellent</div>
          </div>
          <div className="health-orb" style={{
            background: `radial-gradient(circle, ${orbColor} 0%, transparent 70%)`,
            boxShadow: `0 0 40px ${orbColor}40`,
            border: `2px solid ${orbColor}80`
          }}>
            {healthScore}
          </div>
        </div>
      </div>

      {/* Snapshot Cards */}
      <div className="grid-3">
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Scans</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{scans.length}</div>
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Last Result</div>
          {scans[0] ? (
            <div>
              <span className={`badge ${scans[0].result_label === 'Normal' ? 'badge-success' : 'badge-danger'}`}>{scans[0].result_label}</span>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 8 }}>{new Date(scans[0].created_at).toLocaleDateString()}</div>
            </div>
          ) : <div style={{ color: 'var(--text-muted)' }}>None yet</div>}
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Health Streak</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>14 <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 400 }}>days</span></div>
        </div>
      </div>

      {/* Smart Upload Widget */}
      <div className="glass-card" style={{ padding: 40, position: 'relative', overflow: 'hidden' }}>
        <h2 style={{ marginBottom: 24, fontSize: '1.4rem' }}>Analyze New Scan</h2>
        
        {reveal ? (
          <div style={{
            animation: 'flipIn 0.8s cubic-bezier(0.4,0,0.2,1) both',
            display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: 20
          }}>
            <style>{`@keyframes flipIn { 0% { transform: rotateY(90deg); opacity: 0; } 100% { transform: rotateY(0); opacity: 1; } }`}</style>
            <div style={{ fontSize: '4rem', marginBottom: 16 }}>{reveal.result === 'Normal' ? '✨' : '⚠️'}</div>
            <h3 style={{ fontSize: '1.8rem', color: reveal.result === 'Normal' ? 'var(--accent-green)' : 'var(--accent-red)' }}>{reveal.result}</h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 400, marginTop: 12, marginBottom: 24 }}>
              {reveal.result === 'Normal' 
                ? "Great news! The AI found no abnormalities. A doctor will verify this soon."
                : "The AI detected something that needs review. Don't worry, your doctor is being notified."}
            </p>
            <div style={{ display: 'flex', gap: 16 }}>
              <button className="btn-secondary" onClick={() => { setReveal(null); setFile(null); }}>Upload Another</button>
              <Link to={`/patient/scans/${reveal.id}`} className="btn-primary">View Full Details</Link>
            </div>
          </div>
        ) : processing ? (
          <div style={{ padding: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', border: '4px solid var(--border)', borderTopColor: 'var(--accent-cyan)', animation: 'spin 1s linear infinite', marginBottom: 24 }} />
            <h3 style={{ fontSize: '1.4rem', color: 'var(--accent-cyan)' }}>AI is analyzing your scan...</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>This usually takes about 5 seconds.</p>
          </div>
        ) : (
          <form onSubmit={handleUpload}>
            <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  flex: 2, minWidth: 280, height: 220, border: '2px dashed var(--accent-cyan)', borderRadius: 'var(--radius-lg)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  background: file ? 'var(--accent-cyan-dim)' : 'rgba(0,0,0,0.3)', cursor: 'pointer', transition: 'all 300ms',
                }}
              >
                <input type="file" ref={fileInputRef} onChange={e => setFile(e.target.files[0])} style={{ display: 'none' }} accept="image/*" />
                {file ? (
                  <>
                    <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🖼️</div>
                    <div style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{file.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 8 }}>Ready for analysis</div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '3rem', marginBottom: 16, opacity: 0.9 }}>+</div>
                    <div style={{ fontWeight: 500, fontSize: '1.1rem' }}>Drag & Drop Image</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 8 }}>or click to browse</div>
                  </>
                )}
              </div>

              <div style={{ flex: 1, minWidth: 260, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label>Scan Modality</label>
                  <select className="input-field" value={type} onChange={e => setType(e.target.value)}>
                    <option>X-Ray</option><option>MRI</option><option>CT Scan</option><option>Ultrasound</option>
                  </select>
                </div>
                <div>
                  <label>Body Region</label>
                  <select className="input-field" value={region} onChange={e => setRegion(e.target.value)}>
                    <option>Chest</option><option>Head</option><option>Spine</option><option>Abdomen</option><option>Limbs</option>
                  </select>
                </div>
                <div style={{ marginTop: 'auto' }}>
                  <button type="submit" className="btn-primary w-full" disabled={!file || uploading} style={{ height: 52, fontSize: '1.1rem' }}>
                    {uploading ? 'Uploading...' : 'Analyze Scan ✨'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Recent Scans (Horizontal scroll on mobile, grid on desktop) */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: '1.4rem' }}>Your Recent Scans</h2>
          <span className="btn-ghost" style={{ color: 'var(--accent-cyan)' }}>View All →</span>
        </div>
        
        {scans.length === 0 ? (
          <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>📂</div>
            No scans yet. Upload your first scan above!
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
            {scans.slice(0, 3).map(s => (
              <div key={s.id} className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                    {s.scan_type.includes('Ray') ? '🦴' : s.scan_type.includes('MRI') ? '🧠' : '📸'}
                  </div>
                  <span className={`badge ${s.result_label === 'Normal' ? 'badge-success' : 'badge-danger'}`}>{s.result_label || 'Pending'}</span>
                </div>
                
                <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: 4 }}>{s.scan_type} Scan</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 24 }}>{new Date(s.created_at).toLocaleDateString()}</div>
                
                <Link to={`/patient/scans/${s.id}`} className="btn-secondary w-full" style={{ marginTop: 'auto' }}>
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
