from fastapi import APIRouter
from fastapi.responses import FileResponse
from pathlib import Path
import os

router = APIRouter(prefix="/api/images", tags=["images"])

SEED_IMAGES = Path(__file__).parent.parent.parent.parent / "seed" / "images"


@router.get("/{path:path}")
def serve_image(path: str):
    file_path = SEED_IMAGES / path
    if not file_path.exists() or not file_path.is_file():
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(str(file_path))
