import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

const API = 'http://localhost:5000/api';
const token = () => localStorage.getItem('token');
const headers = () => ({ Authorization: `Bearer ${token()}` });

const COLORS = ['#00FFB3', '#FF4D6D', '#FFB800', '#7B61FF'];

function KPI({ icon, label, value, color, sub }) {
  return (
    <div className="kpi-card">
      <div className="kpi-icon" style={{ background: `${color}15`, color }}>{icon}</div>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value" style={{ color }}>{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const load = async () => {
      try {
        const [s, a] = await Promise.all([
          axios.get(`${API}/admin/dashboard-stats`, { headers: headers() }),
          axios.get(`${API}/admin/analytics`, { headers: headers() }),
        ]);
        setStats(s.data.data);
        setAnalytics(a.data.data);
      } catch (e) { console.error(e); }
    };
    load();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (!stats) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="skeleton skeleton-title" />
      <div className="grid-4">{[1,2,3,4].map(i => <div key={i} className="skeleton skeleton-card" />)}</div>
      <div className="grid-2">{[1,2].map(i => <div key={i} className="skeleton" style={{ height: 280 }} />)}</div>
    </div>
  );

  const pieData = analytics?.result_distribution || [
    { label: 'Normal', value: 65 }, { label: 'Abnormal', value: 20 },
    { label: 'Inconclusive', value: 10 }, { label: 'Pending', value: 5 },
  ];

  const lineData = analytics?.scans_over_time?.length > 1 ? analytics.scans_over_time : [
    { date: 'Apr 1', count: 12 }, { date: 'Apr 5', count: 18 }, { date: 'Apr 10', count: 15 },
    { date: 'Apr 15', count: 22 }, { date: 'Apr 20', count: 28 }, { date: 'Apr 25', count: 20 },
    { date: 'Apr 29', count: 32 },
  ];

  const barData = analytics?.scan_types?.length > 0 ? analytics.scan_types : [
    { type: 'X-Ray', count: 45 }, { type: 'CT Scan', count: 22 }, { type: 'MRI', count: 18 },
    { type: 'Ultrasound', count: 12 }, { type: 'COVID', count: 8 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Hero */}
      <div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: 4 }}>{greeting()}, <span className="text-cyan">{user.name || 'Admin'}</span></h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid-4">
        <KPI icon="♥" label="Total Patients" value={stats.total_patients} color="var(--accent-cyan)" sub="All time" />
        <KPI icon="◎" label="Total Scans" value={stats.total_scans} color="var(--accent-green)" sub="All time" />
        <KPI icon="⏳" label="Pending Reviews" value={stats.pending_scans} color="var(--accent-amber)" sub={stats.pending_scans > 0 ? 'Requires attention' : 'All clear'} />
        <KPI icon="◆" label="Model Accuracy" value={`${stats.accuracy_rate}%`} color="var(--accent-purple)" sub="Last 30 days" />
      </div>

      {/* Charts Row */}
      <div className="grid-2">
        {/* Line Chart */}
        <div className="glass-card-static">
          <h3 style={{ marginBottom: 20 }}>Scans Over Time</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lineData}>
              <XAxis dataKey="date" stroke="#4A6484" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#4A6484" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#0F2137', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, color: '#F0F6FF', fontSize: 13 }} />
              <Line type="monotone" dataKey="count" stroke="#00D4FF" strokeWidth={2.5} dot={{ r: 4, fill: '#00D4FF' }} activeDot={{ r: 6, stroke: '#00D4FF', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="glass-card-static">
          <h3 style={{ marginBottom: 20 }}>Result Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="label" cx="50%" cy="50%" innerRadius={65} outerRadius={95} paddingAngle={4} strokeWidth={0}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#0F2137', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, color: '#F0F6FF', fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
            {pieData.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
                {d.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="glass-card-static">
        <h3 style={{ marginBottom: 20 }}>Scans by Type</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={barData}>
            <XAxis dataKey="type" stroke="#4A6484" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#4A6484" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: '#0F2137', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, color: '#F0F6FF', fontSize: 13 }} />
            <Bar dataKey="count" fill="var(--accent-cyan)" radius={[6,6,0,0]} barSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Activity */}
      <div className="glass-card-static">
        <h3 style={{ marginBottom: 16 }}>Recent Activity</h3>
        {stats.recent_activity?.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No recent activity</p>
        ) : (
          <table className="data-table">
            <thead><tr><th>Patient</th><th>Type</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {(stats.recent_activity || []).map((s, i) => (
                <tr key={s.id || i}>
                  <td>{s.patient_name}</td>
                  <td><span className="mono" style={{ fontSize: '0.8rem' }}>{s.scan_type}</span></td>
                  <td><span className={`badge ${s.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>{s.status}</span></td>
                  <td className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
