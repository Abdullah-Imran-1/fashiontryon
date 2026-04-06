import os, time, uuid, shutil
from flask import Blueprint, request, jsonify
import werkzeug.utils
from gradio_client import Client, handle_file

image_video_bp = Blueprint('image_video', __name__)

UPLOAD_FOLDER = 'temp'
VIDEO_FOLDER = 'results/videos'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

# ✅ DIRECT TOKEN SETTING
HF_API_TOKEN = ""

# Initialize Gradio Client for LTX-2-Turbo
# We initialize it outside the function for better performance
try:
    client = Client("alexnasa/LTX-2-Turbo", token=HF_API_TOKEN)
except Exception as e:
    print(f"⚠️ Warning: Could not initialize Gradio Client: {e}")

for folder in [UPLOAD_FOLDER, VIDEO_FOLDER]:
    os.makedirs(folder, exist_ok=True)


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def generate_video_ltx(image_path, prompt, final_output_path):
    """Uses the LTX-2-Turbo model via Gradio Client"""
    try:
        # LTX-2-Turbo supports both Image-to-Video and Text-to-Video.
        # If image_path is provided, we use handle_file to prepare it.
        result = client.predict(
            input_image=handle_file(image_path) if image_path else None,
            prompt=prompt,
            negative_prompt="low quality, blurry, distorted",
            video_length=40,  # This usually maps to duration
            seed=42,
            api_name="/generate_video"
        )

        # Gradio returns a path to a temporary file
        temp_video_path = result[0] if isinstance(result, (list, tuple)) else result

        # Move the file from temp to your results folder
        shutil.copy(temp_video_path, final_output_path)
        return True
    except Exception as e:
        print(f"❌ Gradio Generation Error: {e}")
        return False


@image_video_bp.route('/image-to-video', methods=['POST'])
def image_to_video():
    try:
        # 1. Validation
        image_file = request.files.get('image')
        prompt = request.form.get('prompt', '').strip()

        if not prompt:
            return jsonify({'success': False, 'message': 'Prompt is required'}), 400

        unique = uuid.uuid4().hex[:8]
        ts = int(time.time())
        video_filename = f"video_{unique}_{ts}.mp4"
        video_path = os.path.join(VIDEO_FOLDER, video_filename)

        # 2. Handle Image-to-Video vs Text-to-Video
        saved_image_path = None
        if image_file and allowed_file(image_file.filename):
            ext = image_file.filename.rsplit('.', 1)[1].lower()
            saved_image_path = os.path.join(UPLOAD_FOLDER, f"img_{unique}_{ts}.{ext}")
            image_file.save(saved_image_path)

        # 3. Generate
        success = generate_video_ltx(saved_image_path, prompt, video_path)

        # 4. Cleanup and Response
        if saved_image_path and os.path.exists(saved_image_path):
            os.remove(saved_image_path)

        if success and os.path.exists(video_path):
            return jsonify({
                'success': True,
                'video_url': f"/results/videos/{video_filename}",
                'filename': video_filename,
                'prompt': prompt
            })
        else:
            return jsonify({'success': False, 'message': 'Video generation failed'}), 500

    except Exception as e:
        print(f"🔥 Route Error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500