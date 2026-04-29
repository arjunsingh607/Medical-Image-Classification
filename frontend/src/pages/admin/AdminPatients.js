import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = 'http://localhost:5000/api';
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function AdminPatients() {
  const [patients, setPatients] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    axios.get(`${API}/admin/patients`, { headers: headers() })
      .then(r => setPatients(r.data.data))
      .catch(console.error);
  }, []);

  const filtered = (patients || []).filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (!patients) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="skeleton skeleton-title" />
      {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 60 }} />)}
    </div>
  );

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>Patients</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>{patients.length} registered patients</p>
        </div>
        <input
          className="input-field"
          style={{ maxWidth: 320 }}
          placeholder="🔍  Search patients..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="glass-card-static" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Email</th>
              <th>Gender</th>
              <th>DOB</th>
              <th>Last Scan</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No patients found</td></tr>
            ) : filtered.map(p => (
              <tr key={p.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
                    }}>{(p.name || '?')[0].toUpperCase()}</div>
                    <span style={{ fontWeight: 500 }}>{p.name}</span>
                  </div>
                </td>
                <td>{p.email}</td>
                <td>{p.gender || '—'}</td>
                <td className="mono" style={{ fontSize: '0.8rem' }}>{p.date_of_birth || '—'}</td>
                <td className="mono" style={{ fontSize: '0.8rem' }}>{p.last_scan ? new Date(p.last_scan).toLocaleDateString() : '—'}</td>
                <td>
                  <Link to={`/admin/patients/${p.id}`} className="btn-ghost" style={{ color: 'var(--accent-cyan)' }}>
                    View →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
