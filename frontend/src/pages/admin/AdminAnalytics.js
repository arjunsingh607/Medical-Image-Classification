import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';

const API = 'http://localhost:5000/api';
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function AdminAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`${API}/admin/analytics`, { headers: headers() })
      .then(r => setData(r.data.data)).catch(console.error);
  }, []);

  if (!data) return <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}><div className="skeleton skeleton-title" /><div className="skeleton" style={{ height: 400 }} /></div>;

  const areaData = [
    { date: 'Apr 1', conf: 82 }, { date: 'Apr 5', conf: 85 }, { date: 'Apr 10', conf: 86 },
    { date: 'Apr 15', conf: 90 }, { date: 'Apr 20', conf: 92 }, { date: 'Apr 25', conf: 95 },
    { date: 'Apr 29', conf: 98 },
  ];

  return (
    <div className="page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingBottom: 60 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>Platform Analytics</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Deep dive into model performance and scan metrics</p>
        </div>
        <button className="btn-secondary">⬇ Export Report (PDF)</button>
      </div>

      <div className="grid-3" style={{ marginBottom: 12 }}>
        <div className="glass-card-static" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px' }}>
          <div style={{ fontSize: '2rem', color: 'var(--accent-purple)' }}>📈</div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Accuracy Trend</div><div style={{ fontWeight: 700, fontSize: '1.2rem' }}>+2.3% <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-secondary)' }}>this month</span></div></div>
        </div>
        <div className="glass-card-static" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px' }}>
          <div style={{ fontSize: '2rem', color: 'var(--accent-cyan)' }}>⏰</div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Peak Scan Time</div><div style={{ fontWeight: 700, fontSize: '1.2rem' }}>Tue 10:00 AM</div></div>
        </div>
        <div className="glass-card-static" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px' }}>
          <div style={{ fontSize: '2rem', color: 'var(--accent-red)' }}>⚠️</div>
          <div><div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Most Common Issue</div><div style={{ fontWeight: 700, fontSize: '1.2rem' }}>Pneumonia <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-secondary)' }}>(23%)</span></div></div>
        </div>
      </div>

      <div className="glass-card-static">
        <h3 style={{ marginBottom: 24 }}>AI Confidence Score Trend</h3>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={areaData}>
            <defs>
              <linearGradient id="colorConf" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-purple)" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="var(--accent-purple)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="date" stroke="#4A6484" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#4A6484" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 5', 100]} />
            <Tooltip contentStyle={{ background: '#0F2137', border: '1px solid rgba(123,97,255,0.3)', borderRadius: 8 }} />
            <Area type="monotone" dataKey="conf" stroke="var(--accent-purple)" strokeWidth={3} fillOpacity={1} fill="url(#colorConf)" activeDot={{ r: 6, stroke: 'var(--accent-purple)', strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-2">
        <div className="glass-card-static">
          <h3 style={{ marginBottom: 24 }}>Top Diagnoses</h3>
          <table className="data-table">
            <thead><tr><th>Diagnosis</th><th>Count</th><th>Trend</th></tr></thead>
            <tbody>
              <tr><td>Pneumonia</td><td>142</td><td className="text-red">↗ +12%</td></tr>
              <tr><td>COVID-19</td><td>86</td><td className="text-green">↘ -5%</td></tr>
              <tr><td>Fracture</td><td>64</td><td className="text-secondary">→ 0%</td></tr>
              <tr><td>Tumor</td><td>28</td><td className="text-red">↗ +2%</td></tr>
            </tbody>
          </table>
        </div>
        <div className="glass-card-static">
          <h3 style={{ marginBottom: 24 }}>Scans by Modality</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.scan_types || [{ type: 'X-Ray', count: 45 }, { type: 'CT', count: 22 }, { type: 'MRI', count: 18 }]} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="type" type="category" stroke="#F0F6FF" fontSize={12} tickLine={false} axisLine={false} width={80} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: '#0F2137', border: '1px solid var(--border)' }} />
              <Bar dataKey="count" fill="var(--accent-cyan)" radius={[0,4,4,0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
