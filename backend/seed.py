<<<<<<< HEAD
"""Seed the database from seed/seed-products.json. Resets all data."""
import json
from pathlib import Path
from backend.database import engine
from backend.models import metadata, products, orders, order_lines
=======
"""Seed the database with sample data from seed/seed-products.json."""
import json
from pathlib import Path
from sqlalchemy import insert, delete, text
from backend.app.db import get_engine, init_db, products, orders, order_lines
>>>>>>> xuanan


SEED_FILE = Path(__file__).parent.parent / "seed" / "seed-products.json"


<<<<<<< HEAD
def run_seed(eng=None):
    if eng is None:
        eng = engine
    metadata.create_all(eng)
    seed_data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    with eng.begin() as conn:
        conn.execute(order_lines.delete())
        conn.execute(orders.delete())
        conn.execute(products.delete())
        for p in seed_data["products"]:
            conn.execute(products.insert().values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p["battery"],
                price=p["price"],
                stock=p["stock"],
                description=p["description"],
                image=p["image"],
            ))
    print(f"Seeded {len(seed_data['products'])} products.")


if __name__ == "__main__":
    run_seed()
    print("Done.")
=======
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
>>>>>>> xuanan
