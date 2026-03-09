from flask import Flask, request, jsonify
from flask_cors import CORS
import face_recognition
import numpy as np
import base64
import io
import os
import psycopg2
import json
import jwt as pyjwt
from PIL import Image
from datetime import datetime

app = Flask(__name__)
CORS(app, origins="*")

JWT_SECRET = os.getenv("JWT_SECRET_KEY", "kidsreward_super_secret_key_2024")


def get_db():
    return psycopg2.connect(
        host=os.getenv("POSTGRES_SERVER", "db"),
        database=os.getenv("POSTGRES_DB", "kids_reward"),
        user=os.getenv("POSTGRES_USER", "postgres"),
        password=os.getenv("POSTGRES_PASSWORD", "postgres"),
        port=os.getenv("POSTGRES_PORT", "5432")
    )


def decode_image(base64_string):
    """Convert base64 image string to numpy array for face_recognition"""
    if "," in base64_string:
        base64_string = base64_string.split(",")[1]
    image_bytes = base64.b64decode(base64_string)
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    return np.array(image)


# ── Health check ──────────────────────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "Face Service OK", "time": str(datetime.now())})


# ── Save face (called during Register or Face Setup page) ─────────────────────
@app.route("/encode", methods=["POST"])
def encode_face():
    """
    Receives: { image: base64string, email: string }
    Detects the face in the image, generates a 128-number descriptor,
    and saves it to the users table in the database.
    """
    try:
        data = request.json
        if not data or "image" not in data or "email" not in data:
            return jsonify({"error": "image and email are required"}), 400

        image_array = decode_image(data["image"])

        # Detect face and get 128-point encoding
        encodings = face_recognition.face_encodings(image_array)

        if len(encodings) == 0:
            return jsonify({
                "error": "No face detected. Please make sure your face is clearly visible, well-lit, and centered in the camera."
            }), 400

        descriptor = encodings[0].tolist()  # Convert numpy array to plain list

        # Save descriptor to database
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            "UPDATE users SET face_descriptor = %s WHERE email = %s RETURNING id, name, email",
            (json.dumps(descriptor), data["email"])
        )
        updated = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()

        if not updated:
            return jsonify({"error": "User not found. Please register first."}), 404

        return jsonify({
            "message": "Face saved successfully!",
            "user": {"id": updated[0], "name": updated[1], "email": updated[2]}
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── Verify face (called on login) ─────────────────────────────────────────────
@app.route("/verify", methods=["POST"])
def verify_face():
    """
    Receives: { image: base64string }
    Detects the face in image, compares against all saved faces in DB.
    Returns a JWT token if a match is found (distance < 0.5).
    """
    try:
        data = request.json
        if not data or "image" not in data:
            return jsonify({"error": "image is required"}), 400

        image_array = decode_image(data["image"])
        encodings = face_recognition.face_encodings(image_array)

        if len(encodings) == 0:
            return jsonify({
                "error": "No face detected. Look directly at the camera and make sure lighting is good."
            }), 400

        unknown_encoding = encodings[0]

        # Load all saved parent face descriptors from database
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            "SELECT id, name, email, role, face_descriptor FROM users WHERE face_descriptor IS NOT NULL AND role = 'parent'"
        )
        rows = cur.fetchall()
        cur.close()
        conn.close()

        if not rows:
            return jsonify({
                "error": "No faces registered yet. Please set up face login from your dashboard first."
            }), 400

        best_match = None
        best_distance = float("inf")

        for row in rows:
            user_id, name, email, role, descriptor_json = row
            stored_encoding = np.array(json.loads(descriptor_json))
            # face_recognition.face_distance returns a value between 0 and 1
            # Lower = more similar. 0 = exact match, 1 = completely different
            distance = face_recognition.face_distance([stored_encoding], unknown_encoding)[0]

            if distance < best_distance:
                best_distance = distance
                best_match = {"id": user_id, "name": name, "email": email, "role": role}

        # 0.5 is a strict threshold (default face_recognition uses 0.6)
        THRESHOLD = 0.5
        if best_distance > THRESHOLD:
            return jsonify({
                "error": "Face not recognized. Please try again or use your password to login.",
                "distance": float(best_distance)
            }), 401

        # Issue JWT token - same format as the Node.js backend
        token = pyjwt.encode(
            {
                "id": best_match["id"],
                "email": best_match["email"],
                "role": best_match["role"],
                "name": best_match["name"],
                "exp": int(datetime.now().timestamp()) + 86400  # 24 hours
            },
            JWT_SECRET,
            algorithm="HS256"
        )

        return jsonify({
            "token": token,
            "user": best_match,
            "distance": float(best_distance),
            "message": f"Welcome back, {best_match['name']}!"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── Check if user has face saved ──────────────────────────────────────────────
@app.route("/status", methods=["POST"])
def face_status():
    """
    Receives: { email: string }
    Returns whether the user has a face descriptor saved.
    """
    try:
        email = request.json.get("email")
        if not email:
            return jsonify({"error": "email required"}), 400

        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            "SELECT face_descriptor IS NOT NULL as has_face FROM users WHERE email = %s",
            (email,)
        )
        row = cur.fetchone()
        cur.close()
        conn.close()

        return jsonify({"has_face": row[0] if row else False})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── Remove face data ──────────────────────────────────────────────────────────
@app.route("/remove", methods=["POST"])
def remove_face():
    """
    Receives: { email: string }
    Removes face descriptor for that user.
    """
    try:
        email = request.json.get("email")
        if not email:
            return jsonify({"error": "email required"}), 400

        conn = get_db()
        cur = conn.cursor()
        cur.execute("UPDATE users SET face_descriptor = NULL WHERE email = %s", (email,))
        conn.commit()
        cur.close()
        conn.close()

        return jsonify({"message": "Face data removed successfully."})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("🤖 Face Recognition Service starting on port 8020...")
    app.run(host="0.0.0.0", port=8020, debug=False)
