import uuid
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy import select, and_

from backend.database import engine
from backend.models import metadata, products, orders, order_lines
from backend.seed import run_seed

SEED_IMAGES = Path(__file__).parent.parent / "seed" / "images"

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def init_db():
    metadata.create_all(engine)
    # Auto-seed if DB is empty
    with engine.connect() as conn:
        count = conn.execute(products.select()).fetchall()
        if not count:
            run_seed(engine)


init_db()


# ── Pydantic models ─────────────────────────────────────────────

class ProductCreate(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: float
    stock: int
    description: str = ""
    image: Optional[str] = None


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: list[OrderLineIn]


class StatusUpdate(BaseModel):
    status: str


# ── Helpers ──────────────────────────────────────────────────────

def row_to_product(row) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "description": row.description,
        "image": row.image,
    }


def row_to_order(row, lines_rows) -> dict:
    return {
        "id": row.id,
        "code": row.code,
        "customer_name": row.customer_name,
        "customer_phone": row.customer_phone,
        "customer_email": row.customer_email,
        "customer_address": row.customer_address,
        "lines": [
            {
                "product_id": l.product_id,
                "product_name": l.product_name,
                "quantity": l.quantity,
                "unit_price": l.unit_price,
            }
            for l in lines_rows
        ],
        "subtotal": row.subtotal,
        "shipping_fee": row.shipping_fee,
        "total": row.total,
        "status": row.status,
        "created_at": row.created_at,
    }


def calc_shipping(subtotal: float) -> float:
    return 0.0 if subtotal >= 500000 else 30000.0


def gen_order_code() -> str:
    return "ORD-" + uuid.uuid4().hex[:8].upper()


# ── Images ───────────────────────────────────────────────────────

@app.get("/api/images/{filename}")
def serve_image(filename: str):
    path = SEED_IMAGES / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(str(path))


# ── Products ─────────────────────────────────────────────────────

@app.get("/api/products")
def list_products(search: str = "", category: str = "", grade: str = ""):
    with engine.connect() as conn:
        q = products.select()
        if search:
            q = q.where(products.c.name.ilike(f"%{search}%"))
        if category:
            q = q.where(products.c.category == category)
        if grade:
            q = q.where(products.c.grade == grade)
        rows = conn.execute(q).fetchall()
    return [row_to_product(r) for r in rows]


@app.get("/api/products/{product_id}")
def get_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(products.select().where(products.c.id == product_id)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return row_to_product(row)


@app.post("/api/products", status_code=201)
def create_product(payload: ProductCreate):
    new_id = "d" + uuid.uuid4().hex[:8]
    with engine.begin() as conn:
        conn.execute(products.insert().values(
            id=new_id,
            name=payload.name,
            category=payload.category,
            grade=payload.grade,
            battery=payload.battery,
            price=payload.price,
            stock=payload.stock,
            description=payload.description,
            image=payload.image,
        ))
        row = conn.execute(products.select().where(products.c.id == new_id)).fetchone()
    return row_to_product(row)


@app.put("/api/products/{product_id}")
def update_product(product_id: str, payload: ProductCreate):
    with engine.begin() as conn:
        existing = conn.execute(products.select().where(products.c.id == product_id)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(
            products.update().where(products.c.id == product_id).values(
                name=payload.name,
                category=payload.category,
                grade=payload.grade,
                battery=payload.battery,
                price=payload.price,
                stock=payload.stock,
                description=payload.description,
                image=payload.image,
            )
        )
        row = conn.execute(products.select().where(products.c.id == product_id)).fetchone()
    return row_to_product(row)


@app.delete("/api/products/{product_id}", status_code=204)
def delete_product(product_id: str):
    with engine.begin() as conn:
        existing = conn.execute(products.select().where(products.c.id == product_id)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(products.delete().where(products.c.id == product_id))


# ── Orders ───────────────────────────────────────────────────────

@app.get("/api/orders")
def list_orders():
    with engine.connect() as conn:
        order_rows = conn.execute(orders.select().order_by(orders.c.created_at.desc())).fetchall()
        result = []
        for o in order_rows:
            lines_rows = conn.execute(
                order_lines.select().where(order_lines.c.order_id == o.id)
            ).fetchall()
            result.append(row_to_order(o, lines_rows))
    return result


@app.get("/api/orders/{code_or_id}")
def get_order(code_or_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            orders.select().where(
                (orders.c.code == code_or_id) | (orders.c.id == code_or_id)
            )
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Order not found")
        lines_rows = conn.execute(
            order_lines.select().where(order_lines.c.order_id == row.id)
        ).fetchall()
    return row_to_order(row, lines_rows)


@app.post("/api/orders", status_code=201)
def create_order(payload: OrderCreate):
    if not payload.lines:
        raise HTTPException(status_code=400, detail="Order must have at least one line.")

    with engine.begin() as conn:
        # Validate & lock stock
        line_details = []
        subtotal = 0.0
        for line in payload.lines:
            product_row = conn.execute(
                products.select().where(products.c.id == line.product_id)
            ).fetchone()
            if not product_row:
                raise HTTPException(status_code=400, detail=f"Product {line.product_id} not found.")
            if product_row.stock == 0:
                raise HTTPException(status_code=400, detail=f"'{product_row.name}' is sold out.")
            if line.quantity > product_row.stock:
                raise HTTPException(
                    status_code=400,
                    detail=f"Only {product_row.stock} of '{product_row.name}' in stock."
                )
            subtotal += product_row.price * line.quantity
            line_details.append({
                "product_id": line.product_id,
                "product_name": product_row.name,
                "quantity": line.quantity,
                "unit_price": product_row.price,
            })

        shipping_fee = calc_shipping(subtotal)
        total = subtotal + shipping_fee
        order_id = str(uuid.uuid4())
        code = gen_order_code()
        created_at = datetime.now(timezone.utc).isoformat()

        conn.execute(orders.insert().values(
            id=order_id,
            code=code,
            customer_name=payload.customer_name,
            customer_phone=payload.customer_phone,
            customer_email=payload.customer_email,
            customer_address=payload.customer_address,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
            created_at=created_at,
        ))

        for ld in line_details:
            conn.execute(order_lines.insert().values(
                id=str(uuid.uuid4()),
                order_id=order_id,
                **ld,
            ))
            # Decrement stock
            conn.execute(
                products.update()
                .where(products.c.id == ld["product_id"])
                .values(stock=products.c.stock - ld["quantity"])
            )

        # Fetch to return
        order_row = conn.execute(orders.select().where(orders.c.id == order_id)).fetchone()
        lines_rows = conn.execute(
            order_lines.select().where(order_lines.c.order_id == order_id)
        ).fetchall()

    return row_to_order(order_row, lines_rows)


@app.put("/api/orders/{order_id}/status")
def update_order_status(order_id: str, payload: StatusUpdate):
    valid_statuses = {"New", "Shipping", "Completed", "Cancelled"}
    if payload.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status.")

    with engine.begin() as conn:
        order_row = conn.execute(orders.select().where(orders.c.id == order_id)).fetchone()
        if not order_row:
            raise HTTPException(status_code=404, detail="Order not found")

        old_status = order_row.status
        new_status = payload.status

        # Restore stock when cancelling
        if new_status == "Cancelled" and old_status != "Cancelled":
            lines_rows = conn.execute(
                order_lines.select().where(order_lines.c.order_id == order_id)
            ).fetchall()
            for line in lines_rows:
                conn.execute(
                    products.update()
                    .where(products.c.id == line.product_id)
                    .values(stock=products.c.stock + line.quantity)
                )

        # Un-cancel: decrement stock back
        if old_status == "Cancelled" and new_status != "Cancelled":
            lines_rows = conn.execute(
                order_lines.select().where(order_lines.c.order_id == order_id)
            ).fetchall()
            for line in lines_rows:
                product_row = conn.execute(
                    products.select().where(products.c.id == line.product_id)
                ).fetchone()
                if product_row and product_row.stock < line.quantity:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Insufficient stock for '{line.product_name}'."
                    )
                conn.execute(
                    products.update()
                    .where(products.c.id == line.product_id)
                    .values(stock=products.c.stock - line.quantity)
                )

        conn.execute(
            orders.update().where(orders.c.id == order_id).values(status=new_status)
        )
        updated = conn.execute(orders.select().where(orders.c.id == order_id)).fetchone()
        lines_rows = conn.execute(
            order_lines.select().where(order_lines.c.order_id == order_id)
        ).fetchall()

    return row_to_order(updated, lines_rows)
