from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
TEMP_DIR = BASE_DIR / 'tmp'
TEMP_DIR.mkdir(exist_ok=True)

MAX_UPLOAD_SIZE_MB = 50
SUPPORTED_MIME_TYPES = {'application/pdf'}
