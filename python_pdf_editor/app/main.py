from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.config import SUPPORTED_MIME_TYPES, TEMP_DIR
from app.services.pdf_service import PDFService
from app.utils.storage import unique_file_path

app = FastAPI(title='ProPDF Studio', version='1.0.0')

BASE_DIR = Path(__file__).resolve().parent.parent
app.mount('/static', StaticFiles(directory=BASE_DIR / 'static'), name='static')
templates = Jinja2Templates(directory=BASE_DIR / 'templates')


def validate_pdf(upload: UploadFile) -> None:
    if upload.content_type not in SUPPORTED_MIME_TYPES:
        raise HTTPException(status_code=400, detail=f'Unsupported file type for {upload.filename}')


async def save_upload(upload: UploadFile) -> Path:
    validate_pdf(upload)
    target = unique_file_path(TEMP_DIR, upload.filename)
    target.write_bytes(await upload.read())
    return target


@app.get('/', response_class=HTMLResponse)
async def dashboard(request: Request):
    return templates.TemplateResponse('dashboard.html', {'request': request})


@app.get('/health')
async def health():
    return {'status': 'ok'}


@app.post('/api/merge')
async def merge(files: list[UploadFile] = File(...)):
    if len(files) < 2:
        raise HTTPException(status_code=400, detail='Please upload at least 2 PDF files to merge.')

    input_paths = [await save_upload(file) for file in files]
    output_path = unique_file_path(TEMP_DIR, 'merged.pdf')
    PDFService.merge(input_paths, output_path)
    return FileResponse(output_path, filename='merged.pdf', media_type='application/pdf')


@app.post('/api/split')
async def split(
    file: UploadFile = File(...),
    start_page: int = Form(...),
    end_page: int = Form(...),
):
    input_path = await save_upload(file)
    output_path = unique_file_path(TEMP_DIR, 'split.pdf')
    try:
        PDFService.split(input_path, output_path, start_page, end_page)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    return FileResponse(output_path, filename='split.pdf', media_type='application/pdf')


@app.post('/api/rotate')
async def rotate(
    file: UploadFile = File(...),
    page_number: int = Form(...),
    angle: int = Form(...),
):
    input_path = await save_upload(file)
    output_path = unique_file_path(TEMP_DIR, 'rotated.pdf')
    try:
        PDFService.rotate(input_path, output_path, page_number, angle)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    return FileResponse(output_path, filename='rotated.pdf', media_type='application/pdf')


@app.post('/api/watermark')
async def watermark(file: UploadFile = File(...), watermark: UploadFile = File(...)):
    input_path = await save_upload(file)
    watermark_path = await save_upload(watermark)
    output_path = unique_file_path(TEMP_DIR, 'watermarked.pdf')
    PDFService.add_watermark(input_path, watermark_path, output_path)
    return FileResponse(output_path, filename='watermarked.pdf', media_type='application/pdf')


@app.post('/api/metadata')
async def metadata(
    file: UploadFile = File(...),
    title: str = Form(''),
    author: str = Form(''),
):
    input_path = await save_upload(file)
    output_path = unique_file_path(TEMP_DIR, 'metadata.pdf')
    PDFService.set_metadata(input_path, output_path, title, author)
    return FileResponse(output_path, filename='metadata.pdf', media_type='application/pdf')


@app.post('/api/encrypt')
async def encrypt(file: UploadFile = File(...), password: str = Form(...)):
    input_path = await save_upload(file)
    output_path = unique_file_path(TEMP_DIR, 'encrypted.pdf')
    PDFService.encrypt(input_path, output_path, password)
    return FileResponse(output_path, filename='encrypted.pdf', media_type='application/pdf')


@app.post('/api/decrypt')
async def decrypt(file: UploadFile = File(...), password: str = Form(...)):
    input_path = await save_upload(file)
    output_path = unique_file_path(TEMP_DIR, 'decrypted.pdf')
    PDFService.decrypt(input_path, output_path, password)
    return FileResponse(output_path, filename='decrypted.pdf', media_type='application/pdf')
