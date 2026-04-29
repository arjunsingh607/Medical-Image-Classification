import base64
import json
import os
import urllib.error
import urllib.request
import uuid

BASE = "http://127.0.0.1:5000"


def request(method, path, token=None, payload=None, raw_body=None, content_type=None):
    url = f"{BASE}{path}"
    data = raw_body
    headers = {}

    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"

    if content_type is not None:
        headers["Content-Type"] = content_type

    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=10) as resp:
        body = resp.read()
        ctype = resp.headers.get("Content-Type", "")
        if "application/json" in ctype:
            return resp.status, json.loads(body.decode("utf-8"))
        return resp.status, body


def build_multipart(fields, files):
    boundary = f"----RadiologyBoundary{uuid.uuid4().hex}"
    parts = []

    for name, value in fields.items():
        parts.append(
            (
                f"--{boundary}\r\n"
                f'Content-Disposition: form-data; name="{name}"\r\n\r\n'
                f"{value}\r\n"
            ).encode("utf-8")
        )

    for name, file_info in files.items():
        filename = file_info["filename"]
        content = file_info["content"]
        mimetype = file_info.get("mimetype", "application/octet-stream")
        parts.append(
            (
                f"--{boundary}\r\n"
                f'Content-Disposition: form-data; name="{name}"; filename="{filename}"\r\n'
                f"Content-Type: {mimetype}\r\n\r\n"
            ).encode("utf-8")
        )
        parts.append(content)
        parts.append(b"\r\n")

    parts.append(f"--{boundary}--\r\n".encode("utf-8"))
    return boundary, b"".join(parts)


def main():
    results = {}

    status, login = request(
        "POST",
        "/api/auth/login",
        payload={"email": "admin@radiology.ai", "password": "Admin@123"},
    )
    token = login["token"]
    results["login"] = {
        "status": status,
        "role": login["user"]["role"],
        "name": login["user"]["name"],
    }

    for name, path in [
        ("health", "/api/health"),
        ("models", "/api/models"),
        ("dashboard", "/api/dashboard"),
        ("metrics", "/api/metrics"),
        ("history", "/api/history"),
        ("audit_logs", "/api/audit-logs"),
        ("me", "/api/auth/me"),
    ]:
        status, data = request("GET", path, token=token)
        results[name] = {"status": status, "type": type(data).__name__}

    sample_image = base64.b64decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO5XW2cAAAAASUVORK5CYII="
    )
    boundary, multipart_body = build_multipart(
        fields={
            "patient_id": "PT-1001",
            "patient_name": "Jane Doe",
            "notes": "Automated verification upload",
        },
        files={
            "file": {
                "filename": "scan.png",
                "content": sample_image,
                "mimetype": "image/png",
            }
        },
    )
    status, prediction = request(
        "POST",
        "/api/predict/covid",
        token=token,
        raw_body=multipart_body,
        content_type=f"multipart/form-data; boundary={boundary}",
    )
    results["predict"] = {
        "status": status,
        "scan_id": prediction["scan"]["id"],
        "prediction": prediction["scan"]["prediction"],
        "confidence": prediction["scan"]["confidence"],
        "risk_level": prediction["scan"]["risk_level"],
    }

    scan_id = prediction["scan"]["id"]
    status, report = request("GET", f"/api/reports/{scan_id}/pdf", token=token)
    results["report"] = {"status": status, "bytes": len(report)}

    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as exc:
        print(json.dumps({"error": exc.code, "reason": exc.reason}, indent=2))
        raise
