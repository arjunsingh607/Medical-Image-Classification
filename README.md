# 🏥 MediScan AI: Enterprise Medical Image Classification

MediScan AI is a state-of-the-art medical platform designed for rapid AI-powered diagnosis of X-Ray, MRI, and CT scans. Built with a robust Flask backend and a stunning, high-performance React frontend, it provides both a command-center interface for doctors and a reassuring, consumer-grade experience for patients.

## ✨ Key Features

### 🛡️ Admin Command Center
- **KPI Dashboard**: Real-time stats on patients, scan volumes, and AI accuracy.
- **Data Visualization**: Interactive charts (Line, Donut, Bar) tracking platform health.
- **Scan Queue**: Centralized review system for medical professionals to add clinical notes.
- **Patient Management**: Searchable database of all registered patients and their histories.

### 🏥 Patient Experience
- **Sci-Fi Aesthetic**: A beautiful "Deep Midnight" design with glassmorphism and breathing animations.
- **Smart Upload**: Instant AI analysis with a multi-stage processing visualization.
- **Health Orb**: A dynamic health score indicator that reacts to scan results.
- **Confetti Results**: Joyful celebrations for "Normal" scan results to reassure patients.

### 🧠 AI Engine
- **Multi-Modality**: Support for X-Ray, MRI, CT, and Ultrasound.
- **Relational Data**: Full SQLite schema for secure tracking of patients, scans, and doctor reviews.
- **Confidence Scoring**: Probability breakdown for every AI detection.

## 🚀 Tech Stack
- **Frontend**: React 18, Recharts, CSS Glassmorphism, Canvas-Confetti.
- **Backend**: Python 3, Flask, JWT Authentication, SQLite.
- **ML Integration**: Extensible inference pipeline for medical imaging models.

## 🛠️ Getting Started

### Prerequisites
- Node.js v18+
- Python 3.9+

### Installation
1. **Clone the Repo**:
   ```bash
   git clone https://github.com/arjunsingh607/Medical-Image-Classification.git
   cd Medical-Image-Classification
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```

3. **Frontend Setup**:
   ```bash
   cd ../frontend
   npm install
   npm start
   ```

## 🔒 Security
- **JWT Auth**: Secure role-based access for Admins and Patients.
- **Encryption**: Designed with HIPAA-compliant data flow patterns.

---
Developed with ❤️ by Arjun Singh
