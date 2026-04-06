import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

UPLOAD_FOLDER = os.path.join(BASE_DIR, "..", "uploads")
RESULT_FOLDER = os.path.join(BASE_DIR, "..", "results")

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg","webp"}

#SECRET_KEY = "fashion_tryon_secret_key"
