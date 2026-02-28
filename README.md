# ProPDF Studio (Python)

A production-style PDF editing tool built with **FastAPI + Jinja UI + pypdf**.

## Features
- Merge multiple PDFs
- Split by page range
- Rotate single pages
- Add watermark from another PDF
- Set metadata (title, author)
- Encrypt and decrypt files
- Health check endpoint (`/health`)

## Project structure
```
python_pdf_editor/
  app/
    main.py
    config.py
    services/pdf_service.py
    utils/storage.py
  templates/
    base.html
    dashboard.html
  static/
    style.css
  tests/
    test_pdf_service.py
  requirements.txt
  run.py
```

## Run locally
```bash
cd python_pdf_editor
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

Then open `http://localhost:8080`.

## API endpoints
- `POST /api/merge`
- `POST /api/split`
- `POST /api/rotate`
- `POST /api/watermark`
- `POST /api/metadata`
- `POST /api/encrypt`
- `POST /api/decrypt`

## Testing
```bash
cd python_pdf_editor
pytest -q
```
