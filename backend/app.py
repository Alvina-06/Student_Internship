from flask import Flask, request, jsonify
import sqlite3
import pandas as pd
import numpy as np
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # allows your frontend to communicate with backend

DB = "database.db"

# ---------- DATABASE CONNECTION ----------
def get_db_connection():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

# ---------- STUDENT ROUTES ----------

@app.route("/student_login", methods=["POST"])
def student_login():
    data = request.get_json()
    email = data["email"].strip().lower()

    # Only allow institutional emails
    if not email.endswith("@bmsce.ac.in"):
        return jsonify({"error": "Only @bmsce.ac.in emails are allowed."}), 403

    conn = get_db_connection()
    cursor = conn.cursor()

    # Check if student already exists
    cursor.execute("SELECT * FROM students WHERE email = ?", (email,))
    existing = cursor.fetchone()

    if existing:
        student = dict(existing)
        conn.close()
        return jsonify({"message": "Login successful", "student": student})
    else:
        # Auto-register student
        cursor.execute(
            "INSERT INTO students (name, email, course) VALUES (?, ?, ?)",
            ("Unknown", email, "Unknown")
        )
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()

        return jsonify({
            "message": "Student auto-registered successfully",
            "student": {
                "student_id": new_id,
                "email": email,
                "name": "Unknown",
                "course": "Unknown"
            }
        })


@app.route("/students", methods=["GET"])
def get_students():
    conn = get_db_connection()
    students = conn.execute("SELECT * FROM students").fetchall()
    conn.close()
    return jsonify([dict(row) for row in students])

# ---------- INTERNSHIP ROUTES ----------

@app.route("/internships", methods=["POST"])
def add_internship():
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''INSERT INTO internships
        (student_id, company_name, domain, duration, status, performance_score, start_date)
        VALUES (?, ?, ?, ?, ?, ?, ?)''',
        (data["student_id"], data["company_name"], data["domain"],
         data["duration"], data["status"], data.get("performance_score"), data["start_date"]))
    conn.commit()
    conn.close()
    return jsonify({"message": "Internship added successfully!"})

@app.route("/internships", methods=["GET"])
def get_internships():
    conn = get_db_connection()
    internships = conn.execute("SELECT * FROM internships").fetchall()
    conn.close()
    return jsonify([dict(row) for row in internships])

# ---------- ANALYTICS (Pandas + NumPy) ----------

@app.route("/analytics", methods=["GET"])
def internship_analytics():
    conn = sqlite3.connect(DB)
    df = pd.read_sql_query("SELECT * FROM internships", conn)

    if df.empty:
        return jsonify({"message": "No internship data available."})

    domain_counts = df['domain'].value_counts().to_dict()
    status_counts = df['status'].value_counts().to_dict()
    avg_score = np.round(df['performance_score'].dropna().mean(), 2)

    return jsonify({
        "domain_counts": domain_counts,
        "status_counts": status_counts,
        "avg_performance_score": avg_score
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

