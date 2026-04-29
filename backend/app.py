from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from src.database import init_db
from src.routes import bp
import os
import logging

app = Flask(__name__)
app.config.update(
    JSON_SORT_KEYS=False,
    MAX_CONTENT_LENGTH=12 * 1024 * 1024,
)

CORS(app, resources={r"/api/*": {"origins": "*"}})

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    default_limits=["120 per hour"],
)

app.register_blueprint(bp, url_prefix='/api')

@app.route("/")
def home():
    return jsonify({"message": "Radiology AI API running"})

@app.errorhandler(404)
def not_found(_error):
    return jsonify({"success": False, "error": "Endpoint not found"}), 404

@app.errorhandler(500)
def server_error(_error):
    return jsonify({"success": False, "error": "Internal server error"}), 500

if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)
