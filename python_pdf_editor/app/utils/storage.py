import uuid
from pathlib import Path


def unique_file_path(directory: Path, original_filename: str) -> Path:
    extension = Path(original_filename).suffix or '.pdf'
    return directory / f"{uuid.uuid4().hex}{extension}"
