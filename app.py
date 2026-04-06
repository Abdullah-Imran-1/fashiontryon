import os
from dotenv import load_dotenv
load_dotenv()
from flask import Flask, render_template, redirect, url_for, session, request, jsonify, flash
from flask_sqlalchemy import SQLAlchemy
from flask import send_from_directory
from flask_bcrypt import Bcrypt
from datetime import datetime
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from backend.image_video_api import image_video_bp  # This will now work after updating image_video_api.py
import urllib

# ------------------------
# FLASK APP CONFIGURATION
# ------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_FOLDER = os.path.join(BASE_DIR, 'static')
TEMPLATE_FOLDER = os.path.join(BASE_DIR, 'templates')

app = Flask(__name__,
            static_folder=STATIC_FOLDER,
            template_folder=TEMPLATE_FOLDER)

# ✅ ADDED (Change 1)
from backend.tryon_api import tryon_bp

app.secret_key = 'fashion-tryon-secret-key-2024'  # Important for sessions

# ------------------------
# GOOGLE OAUTH CONFIG
# ------------------------
GOOGLE_CLIENT_ID = '625484007027-2228me73f6ji96lsamaaojdio0u7aqrc.apps.googleusercontent.com'

# ------------------------
# DATABASE CONFIGURATION (SQL SERVER)
# ------------------------
SERVER_NAME = r'(localdb)\MSSQLLocalDB'
DATABASE_NAME = 'FashionTryOnDB'

params = urllib.parse.quote_plus(
    f"DRIVER={{ODBC Driver 17 for SQL Server}};"
    f"SERVER={SERVER_NAME};"
    f"DATABASE={DATABASE_NAME};"
    "Trusted_Connection=yes;"
)

app.config['SQLALCHEMY_DATABASE_URI'] = f"mssql+pyodbc:///?odbc_connect={params}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# ------------------------
# INITIALIZE EXTENSIONS
# ------------------------
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)

# ------------------------
# USER MODEL
# ------------------------
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200))
    name = db.Column(db.String(100))
    google_id = db.Column(db.String(100), unique=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)

# Create tables if they don't exist
with app.app_context():
    db.create_all()

# ------------------------
# ROUTES
# ------------------------
@app.route('/')
def index():
    return render_template('login.html')

@app.route('/login', methods=['POST'])
def login():
    email = request.form.get('email')
    password = request.form.get('password')

    if not email or not password:
        return jsonify({'success': False, 'message': 'Please enter both email and password!'})

    user = User.query.filter_by(email=email).first()

    if user and user.password and bcrypt.check_password_hash(user.password, password):
        session['user_id'] = user.id
        session['user_email'] = user.email
        session['username'] = user.name or user.email.split('@')[0]
        session['user_role'] = 'user'
        return jsonify({'success': True, 'message': 'Login successful!'})
    else:
        return jsonify({'success': False, 'message': 'Invalid email or password!'})

@app.route('/google-login', methods=['POST'])
def google_login():
    token = request.json.get('token')
    if not token:
        return jsonify({'success': False, 'message': 'No token provided!'})

    try:
        idinfo = id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            GOOGLE_CLIENT_ID
        )

        if not idinfo.get("email_verified"):
            return jsonify({'success': False, 'message': 'Email not verified by Google'})

        google_id = idinfo['sub']
        email = idinfo['email']
        name = idinfo.get('name', '')

        user = User.query.filter_by(email=email).first()

        if user:
            if user.password and not user.google_id:
                return jsonify({
                    'success': False,
                    'message': 'This email is already registered with password login.'
                })
            if not user.google_id:
                user.google_id = google_id
                db.session.commit()
        else:
            user = User(email=email, google_id=google_id, name=name)
            db.session.add(user)
            db.session.commit()

        session['user_id'] = user.id
        session['user_email'] = user.email
        session['username'] = user.name or user.email.split('@')[0]
        session['user_role'] = 'user'

        return jsonify({'success': True, 'message': 'Google login successful!'})

    except Exception as e:
        print("Google login error:", e)
        return jsonify({'success': False, 'message': 'Invalid Google token'})

@app.route('/signup', methods=['POST'])
def signup():
    name = request.form.get('name')
    email = request.form.get('email')
    password = request.form.get('password')

    if not name or not email or not password:
        return jsonify({'success': False, 'message': 'Please fill all fields!'})

    if len(password) < 6:
        return jsonify({'success': False, 'message': 'Password must be at least 6 characters!'})

    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({'success': False, 'message': 'This email is already in use!'})

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    user = User(email=email, password=hashed_password, name=name)

    try:
        db.session.add(user)
        db.session.commit()

        session['user_id'] = user.id
        session['user_email'] = user.email
        session['username'] = user.name or user.email.split('@')[0]
        session['user_role'] = 'user'

        return jsonify({'success': True, 'message': 'Account created successfully!'})
    except Exception:
        db.session.rollback()
        return jsonify({'success': False, 'message': 'Error creating account!'})

@app.route('/guest')
def guest():
    if 'user_id' not in session:
        session['user_role'] = 'guest'
        session['username'] = 'Guest'
    return render_template('Gindex.html')

@app.route('/admin')
def admin():
    if 'user_role' not in session:
        return redirect(url_for('index'))
    session['user_role'] = 'admin'
    return render_template('Aindex.html')

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))

@app.route('/check-email', methods=['POST'])
def check_email():
    email = request.json.get('email')
    if not email:
        return jsonify({'exists': False})
    user = User.query.filter_by(email=email).first()
    return jsonify({'exists': user is not None})

@app.route("/results/<path:filename>")
def serve_results(filename):
    # Using BASE_DIR ensures it always points to your project root
    result_dir = os.path.join(BASE_DIR, "results")
    return send_from_directory(result_dir, filename)


#just for checking route
#@app.route("/results/<path:filename>")
#def serve_results(filename):
    return send_from_directory(os.path.join(BASE_DIR, 'results'), filename)



# Add this route in app.py after the existing routes
@app.route('/results/videos/<path:filename>')
def serve_video(filename):
    """Serve generated video files."""
    return send_from_directory('results/videos', filename)

# ✅ ADDED (Change 2) - Register blueprints with URL prefixes
app.register_blueprint(tryon_bp, url_prefix="/api")
app.register_blueprint(image_video_bp, url_prefix="/api")

# ------------------------
# RUN APP
# ------------------------
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)