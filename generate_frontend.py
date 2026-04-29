import os

def write_file(filepath, content):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content.strip() + '\n')

frontend_src = r'c:\Users\botne\OneDrive\Desktop\new 2\final-year-project-main\final-year-project-main\frontend\src'

index_css = """
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=DM+Mono:wght@400;500&display=swap');

:root {
  --bg-primary: #0A0F1E;
  --text-primary: #ffffff;
  --text-secondary: #a0aec0;
  --accent-cyan: #00D4FF;
  --card-bg: #1E2A3A;
  --success: #00C896;
  --warning: #F59E0B;
  --danger: #EF4444;
  --border: rgba(255,255,255,0.1);
  --shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  --font-ui: 'DM Sans', sans-serif;
  --font-mono: 'DM Mono', monospace;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: var(--font-ui);
  background-color: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
  background-image: radial-gradient(circle at top right, rgba(0, 212, 255, 0.05), transparent 40%),
                    radial-gradient(circle at bottom left, rgba(0, 212, 255, 0.05), transparent 40%);
}

.glass-card {
  background: rgba(30, 42, 58, 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--shadow);
  transition: all 300ms ease;
}

.glass-card:hover {
  border-color: rgba(0, 212, 255, 0.2);
  box-shadow: 0 0 15px rgba(0, 212, 255, 0.1);
}

.input-field {
  width: 100%;
  background: rgba(0,0,0,0.2);
  border: 1px solid var(--border);
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
  font-family: var(--font-ui);
  margin-top: 8px;
  margin-bottom: 16px;
  transition: border-color 300ms ease;
}
.input-field:focus {
  outline: none;
  border-color: var(--accent-cyan);
}

.btn-primary {
  background: var(--accent-cyan);
  color: var(--bg-primary);
  font-weight: 700;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 300ms ease;
  width: 100%;
}
.btn-primary:hover { opacity: 0.9; }

.text-cyan { color: var(--accent-cyan); }
.text-success { color: var(--success); }
.text-danger { color: var(--danger); }
.text-warning { color: var(--warning); }
.mono { font-family: var(--font-mono); }
"""

index_js = """
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
"""

app_js = """
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPatients from './pages/admin/AdminPatients';
import AdminScans from './pages/admin/AdminScans';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientScanDetail from './pages/patient/PatientScanDetail';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/admin" element={<ProtectedRoute role="admin" />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="patients" element={<AdminPatients />} />
          <Route path="scans" element={<AdminScans />} />
          <Route path="analytics" element={<AdminAnalytics />} />
        </Route>
        
        <Route path="/patient" element={<ProtectedRoute role="patient" />}>
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="scans/:id" element={<PatientScanDetail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
"""

protected_route = """
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ role }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  if (!user || !localStorage.getItem('token')) {
    return <Navigate to="/login" replace />;
  }
  
  if (user.role !== role) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }
  
  return <Outlet />;
}
"""

login_js = """
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const [email, setEmail] = useState('admin@radiology.ai');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.data.user));
        navigate(`/${res.data.data.user.role}/dashboard`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div style={{display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh'}}>
      <div className="glass-card" style={{width: 400}}>
        <h2 className="text-cyan">Login</h2>
        {error && <div style={{color:'var(--danger)', marginBottom: 16}}>{error}</div>}
        <form onSubmit={handleLogin}>
          <label>Email</label>
          <input className="input-field" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
          <label>Password</label>
          <input className="input-field" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
          <button className="btn-primary" type="submit">Access Platform</button>
        </form>
        <p style={{marginTop: 16, textAlign: 'center'}}>
          Patient? <Link to="/register" className="text-cyan">Register here</Link>
        </p>
      </div>
    </div>
  );
}
"""

register_js = """
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', dob: '', gender: 'Male' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);
      if (res.data.success) {
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div style={{display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh'}}>
      <div className="glass-card" style={{width: 400}}>
        <h2 className="text-cyan">Patient Registration</h2>
        {error && <div style={{color:'var(--danger)', marginBottom: 16}}>{error}</div>}
        <form onSubmit={handleRegister}>
          <label>Name</label>
          <input className="input-field" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} required />
          <label>Email</label>
          <input className="input-field" type="email" value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} required />
          <label>Password</label>
          <input className="input-field" type="password" value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} required />
          <button className="btn-primary" type="submit">Register</button>
        </form>
        <p style={{marginTop: 16, textAlign: 'center'}}>
          Already have an account? <Link to="/login" className="text-cyan">Login</Link>
        </p>
      </div>
    </div>
  );
}
"""

admin_dash_js = """
import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await axios.get('http://localhost:5000/api/admin/dashboard-stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  if (!stats) return <div style={{padding:40}}>Loading...</div>;

  return (
    <div style={{padding: 40}}>
      <h1 className="text-cyan">Admin Dashboard</h1>
      <div style={{display:'flex', gap: 20, marginBottom: 40}}>
        <div className="glass-card" style={{flex: 1}}>
          <div style={{color: 'var(--text-secondary)'}}>Total Patients</div>
          <div style={{fontSize: 32, fontWeight: 'bold'}}>{stats.total_patients}</div>
        </div>
        <div className="glass-card" style={{flex: 1}}>
          <div style={{color: 'var(--text-secondary)'}}>Total Scans</div>
          <div style={{fontSize: 32, fontWeight: 'bold'}}>{stats.total_scans}</div>
        </div>
        <div className="glass-card" style={{flex: 1}}>
          <div style={{color: 'var(--text-secondary)'}}>Pending Scans</div>
          <div style={{fontSize: 32, fontWeight: 'bold'}}>{stats.pending_scans}</div>
        </div>
      </div>
      
      <h2>Recent Activity</h2>
      <div className="glass-card">
        <table style={{width: '100%', textAlign: 'left', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{borderBottom: '1px solid var(--border)'}}>
              <th style={{padding: 12}}>Patient</th>
              <th>Type</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {stats.recent_activity.map(scan => (
              <tr key={scan.id} style={{borderBottom: '1px solid rgba(255,255,255,0.05)'}}>
                <td style={{padding: 12}}>{scan.patient_name}</td>
                <td>{scan.scan_type}</td>
                <td><span className={scan.status === 'completed' ? 'text-success' : 'text-warning'}>{scan.status}</span></td>
                <td className="mono">{new Date(scan.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
"""

patient_dash_js = """
import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function PatientDashboard() {
  const [scans, setScans] = useState([]);
  const [file, setFile] = useState(null);

  const fetchScans = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('http://localhost:5000/api/patient/me/scans', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setScans(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchScans(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('scan_type', 'chest_xray');
    
    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:5000/api/patient/upload', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      alert('Upload successful');
      setFile(null);
      fetchScans();
    } catch (err) {
      alert('Upload failed');
    }
  };

  return (
    <div style={{padding: 40, maxWidth: 800, margin: '0 auto'}}>
      <h1 className="text-cyan">Patient Dashboard</h1>
      
      <div className="glass-card" style={{marginBottom: 40}}>
        <h2>Upload New Scan</h2>
        <form onSubmit={handleUpload} style={{display:'flex', gap: 16, alignItems:'center'}}>
          <input type="file" onChange={e => setFile(e.target.files[0])} accept="image/*" className="input-field" style={{marginBottom: 0}} />
          <button type="submit" className="btn-primary" style={{width: 'auto'}}>Analyze Scan</button>
        </form>
      </div>
      
      <h2>My Scans</h2>
      <div className="glass-card">
        {scans.length === 0 ? <p>No scans found.</p> : (
          <div style={{display:'grid', gap:16}}>
            {scans.map(scan => (
              <div key={scan.id} style={{padding: 16, background: 'rgba(0,0,0,0.2)', borderRadius: 8, display:'flex', justifyContent:'space-between'}}>
                <div>
                  <strong>{scan.scan_type}</strong>
                  <div className="mono" style={{color: 'var(--text-secondary)'}}>{new Date(scan.created_at).toLocaleString()}</div>
                </div>
                <div style={{textAlign: 'right'}}>
                  <div className={scan.result_label === 'Normal' ? 'text-success' : 'text-danger'}>
                    {scan.result_label || 'Pending'}
                  </div>
                  <div className="mono">{scan.confidence_score ? `${scan.confidence_score.toFixed(1)}%` : ''}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
"""

write_file(os.path.join(frontend_src, 'index.css'), index_css)
write_file(os.path.join(frontend_src, 'index.js'), index_js)
write_file(os.path.join(frontend_src, 'App.js'), app_js)
write_file(os.path.join(frontend_src, 'components', 'ProtectedRoute.js'), protected_route)
write_file(os.path.join(frontend_src, 'pages', 'public', 'Login.js'), login_js)
write_file(os.path.join(frontend_src, 'pages', 'public', 'Register.js'), register_js)
write_file(os.path.join(frontend_src, 'pages', 'admin', 'AdminDashboard.js'), admin_dash_js)
write_file(os.path.join(frontend_src, 'pages', 'admin', 'AdminPatients.js'), "import React from 'react'; export default () => <div>Admin Patients</div>")
write_file(os.path.join(frontend_src, 'pages', 'admin', 'AdminScans.js'), "import React from 'react'; export default () => <div>Admin Scans</div>")
write_file(os.path.join(frontend_src, 'pages', 'admin', 'AdminAnalytics.js'), "import React from 'react'; export default () => <div>Admin Analytics</div>")
write_file(os.path.join(frontend_src, 'pages', 'patient', 'PatientDashboard.js'), patient_dash_js)
write_file(os.path.join(frontend_src, 'pages', 'patient', 'PatientScanDetail.js'), "import React from 'react'; export default () => <div>Scan Detail</div>")

print("Frontend scaffolded successfully.")
