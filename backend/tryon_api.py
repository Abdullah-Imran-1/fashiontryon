import os, uuid, time, requests, base64
from flask import Blueprint, request, jsonify
from backend.config import UPLOAD_FOLDER, RESULT_FOLDER, ALLOWED_EXTENSIONS

tryon_bp = Blueprint("tryon_bp", __name__)

REPLICATE_TOKEN = ""


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def get_base64_data_uri(file_path):
    """Sahi MIME type ke saath Base64 convert karne ke liye function."""
    ext = file_path.rsplit(".", 1)[1].lower()

    # MIME type mapping
    mime_map = {
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "png": "image/png",
        "webp": "image/webp",
        "bmp": "image/bmp"
    }

    mime_type = mime_map.get(ext, "image/png")  # Default to png if unknown

    with open(file_path, "rb") as f:
        data = base64.b64encode(f.read()).decode("utf-8")
        return f"data:{mime_type};base64,{data}"


def replicate_tryon(human_data_uri, cloth_data_uri):
    headers = {
        "Authorization": f"Token {REPLICATE_TOKEN}",
        "Content-Type": "application/json"
    }

    payload = {
        "version": "cuuupid/idm-vton:0513734a452173b8173e907e3a59d19a36266e55b48528559432bd21c7d7e985",

        "input": {
            "human_img": human_data_uri,
            "garm_img": cloth_data_uri,
            "garment_des": "fashion garment",
            "is_checked": True,
            "is_checked_crop": False,
            "denoise_steps": 30,
            "seed": 42
        }
    }

    response = requests.post(
        "https://api.replicate.com/v1/predictions",
        headers=headers,
        json=payload
    )

    if response.status_code != 201:
        print("Replicate API Error:", response.text)
        response.raise_for_status()

    return response.json()


@tryon_bp.route("/tryon", methods=["POST"])
def tryon_api():
    try:
        if "model" not in request.files or "garment" not in request.files:
            return jsonify({"success": False, "message": "Files missing"}), 400

        model = request.files["model"]
        garment = request.files["garment"]

        if not allowed_file(model.filename) or not allowed_file(garment.filename):
            return jsonify({"success": False, "message": f"Invalid format. Allowed: {ALLOWED_EXTENSIONS}"}), 400

        # Create folders
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        tryon_dir = os.path.join(RESULT_FOLDER, "tryon")
        os.makedirs(tryon_dir, exist_ok=True)

        # 1. Save locally with original extension
        model_ext = model.filename.rsplit(".", 1)[1].lower()
        garment_ext = garment.filename.rsplit(".", 1)[1].lower()

        model_path = os.path.join(UPLOAD_FOLDER, f"model_{uuid.uuid4().hex}.{model_ext}")
        garment_path = os.path.join(UPLOAD_FOLDER, f"garm_{uuid.uuid4().hex}.{garment_ext}")

        model.save(model_path)
        garment.save(garment_path)

        # 2. Get correct Base64 URI
        human_uri = get_base64_data_uri(model_path)
        cloth_uri = get_base64_data_uri(garment_path)

        # 3. Predict & Poll
        prediction = replicate_tryon(human_uri, cloth_uri)
        poll_url = prediction["urls"]["get"]

        result_url = None
        for _ in range(60):
            poll_res = requests.get(poll_url, headers={"Authorization": f"Token {REPLICATE_TOKEN}"}).json()
            status = poll_res.get("status")

            if status == "succeeded":
                output = poll_res.get("output")
                result_url = output[0] if isinstance(output, list) else output
                break
            elif status == "failed":
                return jsonify({"success": False, "message": "Generation failed on Replicate"}), 500
            time.sleep(1)

        if not result_url:
            return jsonify({"success": False, "message": "Timeout"}), 504

        # 4. Save Final Result
        img_data = requests.get(result_url).content
        result_name = f"tryon_{int(time.time())}.png"
        result_path = os.path.join(tryon_dir, result_name)

        with open(result_path, "wb") as f:
            f.write(img_data)

        # Clean up temp files
        os.remove(model_path)
        os.remove(garment_path)

        return jsonify({"success": True, "result_image": f"/results/tryon/{result_name}"})

    except Exception as e:
        print("🔥 TRYON ERROR:", e)
        return jsonify({"success": False, "message": str(e)}), 500