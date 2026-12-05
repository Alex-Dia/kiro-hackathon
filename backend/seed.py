"""Reset the database to seed data and delete all orders."""
import json
import os
from pathlib import Path

import sys
sys.path.insert(0, str(Path(__file__).parent.parent))

from backend.app.db import get_engine, metadata, products_table, orders_table, order_lines_table

SEED_DIR = Path(__file__).parent.parent / "seed"
DB_PATH = os.environ.get("DATABASE_URL", "take_ownership.db")


def seed():
    engine = get_engine()
    metadata.create_all(engine)

    seed_file = SEED_DIR / "seed-products.json"
    data = json.loads(seed_file.read_text())

    from sqlalchemy import delete, insert

    with engine.begin() as conn:
        conn.execute(delete(order_lines_table))
        conn.execute(delete(orders_table))
        conn.execute(delete(products_table))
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

    print(f"Seeded {len(data['products'])} products. Orders cleared.")


if __name__ == "__main__":
    seed()
