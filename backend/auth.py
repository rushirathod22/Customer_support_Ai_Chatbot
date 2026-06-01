import os
import jwt
import bcrypt
from datetime import datetime, timedelta
from functools import wraps
from flask import request, jsonify
from database import customers

JWT_SECRET = os.environ.get("JWT_SECRET_KEY", "nature_tek_solar_secret_shield_2026")
JWT_ALGORITHM = "HS256"

def hash_password(password):
    """Hash password using bcrypt."""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def check_password(password, hashed_password):
    """Verify standard text password matches bcrypt hash."""
    try:
        return bcrypt.checkpw(password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def generate_token(user_id, role):
    """Generate a JWT token valid for 24 hours."""
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.utcnow() + timedelta(hours=24),
        "iat": datetime.utcnow()
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token):
    """Decode JWT token and return sub & role payload."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return {"error": "Token has expired."}
    except jwt.InvalidTokenError:
        return {"error": "Invalid token security signature."}

def token_required(f):
    """Flask decorator to enforce active valid session token."""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        # Check in Authorization Header (Bearer token)
        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            if auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({"error": "Authentication token is missing."}), 401
            
        payload = decode_token(token)
        if "error" in payload:
            return jsonify({"error": payload["error"]}), 401
            
        # Get active user from database
        user = customers.find_one({"_id": payload["sub"]})
        if not user:
            return jsonify({"error": "User account no longer exists in system database."}), 401
            
        # Set current user context
        request.current_user = user
        return f(*args, **kwargs)
        
    return decorated

def admin_required(f):
    """Flask decorator to enforce current user is an operations Admin."""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            if auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({"error": "Authentication token is missing."}), 401
            
        payload = decode_token(token)
        if "error" in payload:
            return jsonify({"error": payload["error"]}), 401
            
        if payload.get("role") != "admin":
            return jsonify({"error": "Access denied. Administrative role required."}), 403
            
        user = customers.find_one({"_id": payload["sub"]})
        if not user:
            return jsonify({"error": "Admin account not found."}), 401
            
        request.current_user = user
        return f(*args, **kwargs)
        
    return decorated
