"""Seed the database from seed/seed-products.json. Resets all data."""
import json
from pathlib import Path
from backend.database import engine
from backend.models import metadata, products, orders, order_lines


SEED_FILE = Path(__file__).parent.parent / "seed" / "seed-products.json"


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
