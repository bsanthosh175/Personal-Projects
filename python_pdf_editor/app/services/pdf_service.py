from pathlib import Path

from pypdf import PdfReader, PdfWriter


class PDFService:
    @staticmethod
    def merge(files: list[Path], output_path: Path) -> Path:
        writer = PdfWriter()
        for file_path in files:
            reader = PdfReader(str(file_path))
            for page in reader.pages:
                writer.add_page(page)
        with output_path.open('wb') as stream:
            writer.write(stream)
        return output_path

    @staticmethod
    def split(file_path: Path, output_path: Path, start_page: int, end_page: int) -> Path:
        reader = PdfReader(str(file_path))
        total_pages = len(reader.pages)
        if start_page < 1 or end_page > total_pages or start_page > end_page:
            raise ValueError('Invalid page range.')

        writer = PdfWriter()
        for index in range(start_page - 1, end_page):
            writer.add_page(reader.pages[index])

        with output_path.open('wb') as stream:
            writer.write(stream)
        return output_path

    @staticmethod
    def rotate(file_path: Path, output_path: Path, page_number: int, angle: int) -> Path:
        if angle not in {90, 180, 270}:
            raise ValueError('Angle must be one of 90, 180, 270.')

        reader = PdfReader(str(file_path))
        total_pages = len(reader.pages)
        if page_number < 1 or page_number > total_pages:
            raise ValueError('Invalid page number.')

        writer = PdfWriter()
        for idx, page in enumerate(reader.pages, start=1):
            if idx == page_number:
                page.rotate(angle)
            writer.add_page(page)

        with output_path.open('wb') as stream:
            writer.write(stream)
        return output_path

    @staticmethod
    def add_watermark(file_path: Path, watermark_path: Path, output_path: Path) -> Path:
        reader = PdfReader(str(file_path))
        watermark_reader = PdfReader(str(watermark_path))
        watermark_page = watermark_reader.pages[0]

        writer = PdfWriter()
        for page in reader.pages:
            page.merge_page(watermark_page)
            writer.add_page(page)

        with output_path.open('wb') as stream:
            writer.write(stream)
        return output_path

    @staticmethod
    def set_metadata(file_path: Path, output_path: Path, title: str, author: str) -> Path:
        reader = PdfReader(str(file_path))
        writer = PdfWriter()
        for page in reader.pages:
            writer.add_page(page)

        writer.add_metadata({'/Title': title, '/Author': author})

        with output_path.open('wb') as stream:
            writer.write(stream)
        return output_path

    @staticmethod
    def encrypt(file_path: Path, output_path: Path, password: str) -> Path:
        reader = PdfReader(str(file_path))
        writer = PdfWriter()

        for page in reader.pages:
            writer.add_page(page)

        writer.encrypt(password)

        with output_path.open('wb') as stream:
            writer.write(stream)
        return output_path

    @staticmethod
    def decrypt(file_path: Path, output_path: Path, password: str) -> Path:
        reader = PdfReader(str(file_path))
        if reader.is_encrypted:
            reader.decrypt(password)

        writer = PdfWriter()
        for page in reader.pages:
            writer.add_page(page)

        with output_path.open('wb') as stream:
            writer.write(stream)
        return output_path
