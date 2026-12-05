"""Seed the database with sample data from seed/seed-products.json."""
import json
from pathlib import Path
from sqlalchemy import insert, delete, text
from backend.app.db import get_engine, init_db, products, orders, order_lines


SEED_FILE = Path(__file__).parent.parent / "seed" / "seed-products.json"


def seed_products(engine):
    with SEED_FILE.open() as f:
        raw = json.load(f)
        data = raw["products"] if isinstance(raw, dict) and "products" in raw else raw
    with engine.begin() as conn:
        conn.execute(delete(products))
        for item in data:
            conn.execute(insert(products).values(
                id=item["id"],
                name=item["name"],
                category=item["category"],
                grade=item["grade"],
                battery=item.get("battery"),
                price=item["price"],
                stock=item["stock"],
                description=item.get("description", ""),
                image=item.get("image"),
            ))


def seed_all(engine):
    init_db(engine)
    # Clear orders first (FK constraint)
    with engine.begin() as conn:
        conn.execute(delete(order_lines))
        conn.execute(delete(orders))
        # Reset order autoincrement
        conn.execute(text("DELETE FROM sqlite_sequence WHERE name='orders'"))
        conn.execute(text("DELETE FROM sqlite_sequence WHERE name='order_lines'"))
    seed_products(engine)
    print("Database seeded with sample data.")


if __name__ == "__main__":
    engine = get_engine()
    seed_all(engine)
