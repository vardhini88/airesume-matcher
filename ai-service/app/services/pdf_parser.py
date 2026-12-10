import io
import re
from pypdf import PdfReader
from fastapi import HTTPException


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extracts and cleans plain text from PDF file bytes.
    """
    try:
        pdf_stream = io.BytesIO(file_bytes)
        reader = PdfReader(pdf_stream)

        if len(reader.pages) == 0:
            raise HTTPException(status_code=400, detail="The uploaded PDF has no pages.")

        extracted_pages = []
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                extracted_pages.append(page_text)

        full_text = "\n".join(extracted_pages)

        # Clean excessive spaces and blank lines while keeping readability
        cleaned_text = re.sub(r"[ \t]+", " ", full_text)
        cleaned_text = re.sub(r"\n{3,}", "\n\n", cleaned_text).strip()

        if len(cleaned_text) < 30:
            raise HTTPException(
                status_code=400,
                detail="Could not extract readable text from this PDF. Please upload a text-based PDF rather than a scanned image."
            )

        return cleaned_text

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read PDF file: {str(e)}")