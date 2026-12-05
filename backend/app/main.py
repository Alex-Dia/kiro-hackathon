from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .db import get_engine, init_db
from .routes import products as products_router
from .routes import orders as orders_router
from .routes import images as images_router
import os

DB_PATH = os.environ.get("DB_PATH", None)
engine = get_engine(DB_PATH) if DB_PATH else get_engine()

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db(engine)
    # Auto-seed if database is empty
    from sqlalchemy import text
    with engine.connect() as conn:
        count = conn.execute(text("SELECT COUNT(*) FROM products")).scalar()
        if count == 0:
            import json
            from pathlib import Path
            from sqlalchemy import insert
            from .db import products as products_table
            seed_file = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
            with seed_file.open() as f:
                    raw = json.load(f)
                    data = raw["products"] if isinstance(raw, dict) and "products" in raw else raw
            with engine.begin() as c:
                for item in data:
                    c.execute(insert(products_table).values(
                        id=item["id"], name=item["name"], category=item["category"],
                        grade=item["grade"], battery=item.get("battery"),
                        price=item["price"], stock=item["stock"],
                        description=item.get("description", ""), image=item.get("image"),
                    ))


app.include_router(products_router.router)
app.include_router(orders_router.router)
app.include_router(images_router.router)


@app.get("/")
def root():
    return {"status": "ok"}
