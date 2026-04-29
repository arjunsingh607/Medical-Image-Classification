from flask import Blueprint, request, jsonify, g
from .database import connect_db, utc_now, hash_password, record_audit
from .auth import require_token, require_role, create_token
import json

bp = Blueprint('api', __name__)

def json_response(success, data=None, message=None, error=None, status=200):
    return jsonify({
        "success": success,
        "data": data,
        "message": message,
        "error": error
    }), status

@bp.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')
    dob = data.get('dob')
    gender = data.get('gender')
    
    if not all([email, password, name]):
        return json_response(False, error="Email, password and name are required", status=400)
        
    try:
        with connect_db() as conn:
            conn.execute("""
                INSERT INTO users (name, email, password_hash, role, created_at, updated_at)
                VALUES (?, ?, ?, 'patient', ?, ?)
            """, (name, email, hash_password(password), utc_now(), utc_now()))
            
            user_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
            
            conn.execute("""
                INSERT INTO patients (user_id, date_of_birth, gender, created_at)
                VALUES (?, ?, ?, ?)
            """, (user_id, dob, gender, utc_now()))
            conn.commit()
            
            record_audit(user_id, "register", "users", str(user_id), request.remote_addr, request.user_agent.string)
            
        return json_response(True, message="Registration successful", status=201)
    except Exception as e:
        return json_response(False, error=str(e), status=400)

@bp.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return json_response(False, error="Email and password required", status=400)
        
    with connect_db() as conn:
        user = conn.execute("SELECT id, name, email, role, password_hash FROM users WHERE email = ?", (email,)).fetchone()
        
        if not user or user['password_hash'] != hash_password(password):
            return json_response(False, error="Invalid credentials", status=401)
            
        conn.execute("UPDATE users SET last_login = ? WHERE id = ?", (utc_now(), user['id']))
        conn.commit()
        
        token = create_token(user['id'], user['role'])
        record_audit(user['id'], "login", "users", str(user['id']), request.remote_addr, request.user_agent.string)
        
        return json_response(True, data={
            "token": token,
            "user": {
                "id": user['id'],
                "name": user['name'],
                "email": user['email'],
                "role": user['role']
            }
        })

@bp.route('/auth/logout', methods=['POST'])
@require_token
def logout():
    record_audit(g.current_user['id'], "logout", "users", str(g.current_user['id']), request.remote_addr, request.user_agent.string)
    return json_response(True, message="Logged out successfully")

@bp.route('/auth/me', methods=['GET'])
@require_token
def me():
    return json_response(True, data=g.current_user)

@bp.route('/admin/dashboard-stats', methods=['GET'])
@require_role('admin')
def dashboard_stats():
    with connect_db() as conn:
        total_patients = conn.execute("SELECT COUNT(*) FROM patients").fetchone()[0]
        total_scans = conn.execute("SELECT COUNT(*) FROM scans").fetchone()[0]
        pending_scans = conn.execute("SELECT COUNT(*) FROM scans WHERE status = 'pending' OR status = 'processing'").fetchone()[0]
        
        # Recent activity (latest 10 scans)
        recent_scans = conn.execute("""
            SELECT s.id, s.scan_type, s.status, s.created_at, u.name as patient_name
            FROM scans s
            JOIN patients p ON s.patient_id = p.id
            JOIN users u ON p.user_id = u.id
            ORDER BY s.created_at DESC LIMIT 10
        """).fetchall()
        
        return json_response(True, data={
            "total_patients": total_patients,
            "total_scans": total_scans,
            "pending_scans": pending_scans,
            "accuracy_rate": 96.8, # Mocked metric for dashboard
            "recent_activity": [dict(r) for r in recent_scans]
        })

@bp.route('/admin/patients', methods=['GET'])
@require_role('admin')
def admin_patients():
    with connect_db() as conn:
        patients = conn.execute("""
            SELECT p.id, u.name, u.email, p.date_of_birth, p.gender, 
                   (SELECT created_at FROM scans WHERE patient_id = p.id ORDER BY created_at DESC LIMIT 1) as last_scan
            FROM patients p
            JOIN users u ON p.user_id = u.id
        """).fetchall()
        return json_response(True, data=[dict(p) for p in patients])

@bp.route('/admin/patients/<int:id>', methods=['GET'])
@require_role('admin')
def admin_patient_detail(id):
    with connect_db() as conn:
        patient = conn.execute("""
            SELECT p.id, u.name, u.email, p.date_of_birth, p.gender, p.phone, p.address, p.medical_history
            FROM patients p
            JOIN users u ON p.user_id = u.id
            WHERE p.id = ?
        """, (id,)).fetchone()
        
        if not patient:
            return json_response(False, error="Patient not found", status=404)
            
        scans = conn.execute("SELECT * FROM scans WHERE patient_id = ? ORDER BY created_at DESC", (id,)).fetchall()
        
        data = dict(patient)
        data['scans'] = [dict(s) for s in scans]
        return json_response(True, data=data)

@bp.route('/admin/scans', methods=['GET'])
@require_role('admin')
def admin_scans():
    with connect_db() as conn:
        scans = conn.execute("""
            SELECT s.*, u.name as patient_name 
            FROM scans s
            JOIN patients p ON s.patient_id = p.id
            JOIN users u ON p.user_id = u.id
            ORDER BY s.created_at DESC
        """).fetchall()
        return json_response(True, data=[dict(s) for s in scans])

@bp.route('/admin/scans/<int:id>/review', methods=['PATCH'])
@require_role('admin')
def admin_scan_review(id):
    data = request.get_json() or {}
    notes = data.get('notes')
    
    with connect_db() as conn:
        conn.execute("""
            UPDATE scans SET notes = ?, reviewed_by = ?, reviewed_at = ?, status = 'completed'
            WHERE id = ?
        """, (notes, g.current_user['id'], utc_now(), id))
        conn.commit()
        record_audit(g.current_user['id'], "review_scan", "scans", str(id), request.remote_addr, request.user_agent.string)
        
    return json_response(True, message="Scan reviewed successfully")

@bp.route('/admin/analytics', methods=['GET'])
@require_role('admin')
def admin_analytics():
    return json_response(True, data={
        "scans_over_time": [{"date": "2026-04-01", "count": 5}],
        "result_distribution": [{"label": "Normal", "value": 10}, {"label": "Abnormal", "value": 3}],
        "scan_types": [{"type": "covid", "count": 10}],
        "top_diagnoses": [{"diagnosis": "Pneumonia", "count": 5}]
    })

@bp.route('/patient/me/scans', methods=['GET'])
@require_role('patient')
def patient_scans():
    with connect_db() as conn:
        patient = conn.execute("SELECT id FROM patients WHERE user_id = ?", (g.current_user['id'],)).fetchone()
        if not patient:
            return json_response(False, error="Patient record not found", status=404)
            
        scans = conn.execute("SELECT * FROM scans WHERE patient_id = ? ORDER BY created_at DESC", (patient['id'],)).fetchall()
        return json_response(True, data=[dict(s) for s in scans])

@bp.route('/patient/me/scans/<int:id>', methods=['GET'])
@require_role('patient')
def patient_scan_detail(id):
    with connect_db() as conn:
        patient = conn.execute("SELECT id FROM patients WHERE user_id = ?", (g.current_user['id'],)).fetchone()
        
        scan = conn.execute("SELECT * FROM scans WHERE id = ? AND patient_id = ?", (id, patient['id'])).fetchone()
        if not scan:
            return json_response(False, error="Scan not found", status=404)
            
        return json_response(True, data=dict(scan))

@bp.route('/patient/upload', methods=['POST'])
@require_role('patient')
def patient_upload():
    if 'file' not in request.files:
        return json_response(False, error="No file provided", status=400)
        
    scan_type = request.form.get('scan_type', 'xray')
    
    with connect_db() as conn:
        patient = conn.execute("SELECT id FROM patients WHERE user_id = ?", (g.current_user['id'],)).fetchone()
        if not patient:
            return json_response(False, error="Patient record not found", status=404)
            
        # Mock ML inference
        import random
        confidence = random.uniform(85.0, 99.9)
        result_label = "Normal" if random.random() > 0.3 else "Abnormal"
        
        conn.execute("""
            INSERT INTO scans (patient_id, uploaded_by, scan_type, status, confidence_score, result_label, created_at)
            VALUES (?, ?, ?, 'completed', ?, ?, ?)
        """, (patient['id'], g.current_user['id'], scan_type, confidence, result_label, utc_now()))
        
        scan_id = conn.execute("SELECT last_insert_rowid()").fetchone()[0]
        conn.commit()
        record_audit(g.current_user['id'], "upload_scan", "scans", str(scan_id), request.remote_addr, request.user_agent.string)
        
    return json_response(True, data={"id": scan_id, "confidence": confidence, "result": result_label}, message="Scan uploaded and processed")
