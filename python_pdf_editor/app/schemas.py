from dataclasses import dataclass
from pathlib import Path


@dataclass(slots=True)
class PDFFile:
    filename: str
    path: Path


@dataclass(slots=True)
class RotateOptions:
    page_number: int
    angle: int


@dataclass(slots=True)
class SplitOptions:
    start_page: int
    end_page: int
