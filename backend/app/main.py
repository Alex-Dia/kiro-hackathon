import os
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .db import get_engine, metadata
from .routes.products import router as products_router
from .routes.orders import router as orders_router

SEED_DIR = Path(__file__).parent.parent.parent / "seed"
DB_PATH = os.environ.get("DATABASE_URL", "take_ownership.db")


def create_app(db_url: str | None = None, engine=None) -> FastAPI:
    app = FastAPI(title="Take Ownership API")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    if engine is None:
        engine = get_engine(db_url)
        # Create tables and auto-seed only when we own the engine
        metadata.create_all(engine)
        _auto_seed(engine)

    app.state.engine = engine

    # Routes
    app.include_router(products_router, prefix="/api")
    app.include_router(orders_router, prefix="/api")

    # Serve seed images
    @app.get("/api/images/{filename:path}")
    async def serve_image(filename: str):
        path = SEED_DIR / "images" / filename
        if not path.exists():
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="Image not found")
        return FileResponse(path)

    return app


def _auto_seed(engine):
    """Seed DB if products table is empty."""
    import json
    from sqlalchemy import select, insert
    from .db import products_table

    with engine.begin() as conn:
        count = conn.execute(select(products_table)).fetchone()
        if count is not None:
            return  # already seeded

    seed_file = SEED_DIR / "seed-products.json"
    if not seed_file.exists():
        return

    data = json.loads(seed_file.read_text())
    with engine.begin() as conn:
        for p in data["products"]:
            conn.execute(insert(products_table).values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p["battery"],
                price=p["price"],
                stock=p["stock"],
                description=p.get("description"),
                image=p.get("image"),
            ))


app = create_app()
