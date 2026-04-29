import sqlite3
import hashlib
from datetime import datetime, timezone
import json
import uuid

DB_PATH = "radiology.db"

def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()

def hash_password(password: str) -> str:
    return hashlib.sha256(f"radiology::{password}".encode("utf-8")).hexdigest()

def connect_db() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def init_db():
    with connect_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('admin', 'patient')),
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                last_login TEXT,
                is_active INTEGER NOT NULL DEFAULT 1,
                avatar_url TEXT
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS patients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                date_of_birth TEXT,
                gender TEXT,
                phone TEXT,
                address TEXT,
                medical_history TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        """)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id)")

        conn.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER NOT NULL,
                uploaded_by INTEGER NOT NULL,
                scan_type TEXT NOT NULL,
                original_image_url TEXT,
                result_label TEXT,
                confidence_score REAL,
                result_metadata TEXT,
                status TEXT NOT NULL CHECK(status IN ('pending', 'processing', 'completed', 'failed')),
                created_at TEXT NOT NULL,
                reviewed_by INTEGER,
                reviewed_at TEXT,
                notes TEXT,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
                FOREIGN KEY (uploaded_by) REFERENCES users(id),
                FOREIGN KEY (reviewed_by) REFERENCES users(id)
            )
        """)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_scans_patient_id ON scans(patient_id)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_scans_uploaded_by ON scans(uploaded_by)")

        conn.execute("""
            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                action TEXT NOT NULL,
                resource TEXT,
                resource_id TEXT,
                ip_address TEXT,
                user_agent TEXT,
                timestamp TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
        
        # Add Seed Data
        admin_email = "admin@radiology.ai"
        admin = conn.execute("SELECT id FROM users WHERE email = ?", (admin_email,)).fetchone()
        if not admin:
            conn.execute("""
                INSERT INTO users (name, email, password_hash, role, created_at, updated_at, is_active)
                VALUES (?, ?, ?, 'admin', ?, ?, 1)
            """, ("Admin User", admin_email, hash_password("Admin@123"), utc_now(), utc_now()))
            
            # Patients
            for i in range(1, 4):
                email = f"patient{i}@radiology.ai"
                conn.execute("""
                    INSERT INTO users (name, email, password_hash, role, created_at, updated_at, is_active)
                    VALUES (?, ?, ?, 'patient', ?, ?, 1)
                """, (f"Patient {i}", email, hash_password("Patient@123"), utc_now(), utc_now()))
                
                user_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
                
                conn.execute("""
                    INSERT INTO patients (user_id, date_of_birth, gender, phone, address, medical_history, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                """, (user_id, "1990-01-01", "Male", f"555-000{i}", f"{i} Main St", json.dumps({"allergies": [], "conditions": []}), utc_now()))
                
                patient_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
                
                # Scans
                conn.execute("""
                    INSERT INTO scans (patient_id, uploaded_by, scan_type, status, created_at)
                    VALUES (?, ?, ?, 'completed', ?)
                """, (patient_id, user_id, "covid", utc_now()))
        conn.commit()

def record_audit(user_id: int, action: str, resource: str = None, resource_id: str = None, ip_address: str = None, user_agent: str = None):
    with connect_db() as conn:
        conn.execute("""
            INSERT INTO audit_logs (user_id, action, resource, resource_id, ip_address, user_agent, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (user_id, action, resource, resource_id, ip_address, user_agent, utc_now()))
        conn.commit()
