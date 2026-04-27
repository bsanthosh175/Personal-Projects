from pathlib import Path

from pypdf import PdfReader, PdfWriter

from app.services.pdf_service import PDFService


def create_pdf(path: Path, pages: int = 1) -> None:
    writer = PdfWriter()
    for _ in range(pages):
        writer.add_blank_page(width=200, height=200)
    with path.open('wb') as stream:
        writer.write(stream)


def test_merge(tmp_path: Path):
    first = tmp_path / 'first.pdf'
    second = tmp_path / 'second.pdf'
    output = tmp_path / 'merged.pdf'
    create_pdf(first, pages=1)
    create_pdf(second, pages=2)

    PDFService.merge([first, second], output)
    reader = PdfReader(str(output))

    assert len(reader.pages) == 3


def test_split(tmp_path: Path):
    source = tmp_path / 'source.pdf'
    output = tmp_path / 'split.pdf'
    create_pdf(source, pages=5)

    PDFService.split(source, output, 2, 4)
    reader = PdfReader(str(output))

    assert len(reader.pages) == 3


def test_encrypt_decrypt(tmp_path: Path):
    source = tmp_path / 'source.pdf'
    encrypted = tmp_path / 'encrypted.pdf'
    decrypted = tmp_path / 'decrypted.pdf'
    create_pdf(source, pages=1)

    PDFService.encrypt(source, encrypted, 'secret')
    protected_reader = PdfReader(str(encrypted))
    assert protected_reader.is_encrypted

    PDFService.decrypt(encrypted, decrypted, 'secret')
    decrypted_reader = PdfReader(str(decrypted))
    assert not decrypted_reader.is_encrypted
