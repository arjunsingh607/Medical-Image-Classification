import requests
import json
import base64
import os

BASE_URL = 'http://127.0.0.1:5000/api'
results = []

def run_tests():
    global results
    
    # 1. Register a new patient
    print("Test 1: Register patient")
    res1 = requests.post(f"{BASE_URL}/auth/register", json={
        "name": "Test Patient",
        "email": "test@patient.com",
        "password": "Password123",
        "dob": "1995-05-05",
        "gender": "Female"
    })
    results.append(("Register Patient", res1.status_code == 201, res1.text))
    
    # 2. Login as patient
    print("Test 2: Login as patient")
    res2 = requests.post(f"{BASE_URL}/auth/login", json={
        "email": "test@patient.com",
        "password": "Password123"
    })
    token = ""
    if res2.status_code == 200:
        token = res2.json()['data']['token']
    results.append(("Login Patient", res2.status_code == 200, res2.text))
    
    # Patient headers
    headers_p = {"Authorization": f"Bearer {token}"}
    
    # 3. Upload an image as patient
    print("Test 3: Upload scan as patient")
    # create dummy image
    with open('dummy.jpg', 'wb') as f:
        f.write(b'dummy image content')
        
    with open('dummy.jpg', 'rb') as f:
        res3 = requests.post(f"{BASE_URL}/patient/upload", headers=headers_p, files={'file': f})
    results.append(("Patient Upload", res3.status_code == 200, res3.text))
    
    scan_id = ""
    if res3.status_code == 200:
        scan_id = res3.json()['data']['id']
        
    # Patient fetching own scans
    print("Test: Patient fetches own scans")
    res3b = requests.get(f"{BASE_URL}/patient/me/scans", headers=headers_p)
    results.append(("Patient Fetch Scans", res3b.status_code == 200, res3b.text))
    
    # 8. Patient accessing admin
    print("Test 8: Patient access admin")
    res8 = requests.get(f"{BASE_URL}/admin/dashboard-stats", headers=headers_p)
    results.append(("Patient Admin Access Blocked", res8.status_code == 403, res8.text))
    
    # 4. Login as admin
    print("Test 4: Login as admin")
    res4 = requests.post(f"{BASE_URL}/auth/login", json={
        "email": "admin@radiology.ai",
        "password": "Admin@123"
    })
    token_a = ""
    if res4.status_code == 200:
        token_a = res4.json()['data']['token']
    results.append(("Login Admin", res4.status_code == 200, res4.text))
    
    headers_a = {"Authorization": f"Bearer {token_a}"}
    
    # 5. Admin dashboard stats
    print("Test 5: Admin dashboard stats")
    res5 = requests.get(f"{BASE_URL}/admin/dashboard-stats", headers=headers_a)
    results.append(("Admin Stats", res5.status_code == 200, res5.text))
    
    # 6. Admin analytics charts
    print("Test 6: Admin analytics")
    res6 = requests.get(f"{BASE_URL}/admin/analytics", headers=headers_a)
    results.append(("Admin Analytics", res6.status_code == 200, res6.text))
    
    # 7. Admin scan review
    print("Test 7: Admin review scan")
    res7 = requests.patch(f"{BASE_URL}/admin/scans/{scan_id}/review", headers=headers_a, json={
        "notes": "Reviewed, looks fine."
    })
    results.append(("Admin Review", res7.status_code == 200, res7.text))
    
    # 9. Invalid login
    print("Test 9: Invalid login")
    res9 = requests.post(f"{BASE_URL}/auth/login", json={
        "email": "admin@radiology.ai",
        "password": "wrong"
    })
    results.append(("Invalid Login", res9.status_code == 401, res9.text))
    
    # 10. Missing JWT
    print("Test 10: Missing JWT")
    res10 = requests.get(f"{BASE_URL}/admin/dashboard-stats")
    results.append(("Missing JWT Blocked", res10.status_code == 401, res10.text))

    for name, success, out in results:
        print(f"[{'PASS' if success else 'FAIL'}] {name}")
        if not success:
            print("   ->", out)

if __name__ == "__main__":
    run_tests()
