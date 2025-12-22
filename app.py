from flask import Flask, render_template, redirect, url_for, session

app = Flask(__name__)
app.secret_key = 'fashion-tryon-secret-key-2024'  # Important for sessions

@app.route('/')
def index():
    """Main entry point - shows login page"""
    return render_template('login.html')

@app.route('/guest')
def guest():
    """Guest access route - redirects to Gindex.html"""
    session['user_role'] = 'guest'
    session['username'] = 'Guest'
    return render_template('Gindex.html')

@app.route('/admin')
def admin():
    """Admin access route - redirects to Aindex.html"""
    # You can add admin authentication check here if needed
    session['user_role'] = 'admin'
    session['username'] = 'Administrator'
    return render_template('Aindex.html')

@app.route('/logout')
def logout():
    """Logout route"""
    session.clear()
    return redirect(url_for('index'))

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)