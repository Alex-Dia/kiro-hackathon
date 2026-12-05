from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.engine import Engine
from sqlalchemy import select, insert
from pydantic import BaseModel
from typing import List
from datetime import datetime
import random
import string
from ..db import orders, order_lines, products
from ..rules import calculate_shipping, check_stock

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: List[OrderLineIn]


def get_engine_dep():
    from ..main import engine
    return engine


def _gen_order_code() -> str:
    return "TO-" + "".join(random.choices(string.digits, k=8))


@router.get("")
def list_orders(engine: Engine = Depends(get_engine_dep)):
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders).order_by(orders.c.created_at.desc())
        ).mappings().all()
        result = []
        for o in order_rows:
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == o["id"])
            ).mappings().all()
            result.append({**dict(o), "lines": [dict(l) for l in lines]})
        return result


@router.get("/{order_id}")
def get_order(order_id: int, engine: Engine = Depends(get_engine_dep)):
    with engine.connect() as conn:
        o = conn.execute(select(orders).where(orders.c.id == order_id)).mappings().first()
        if not o:
            raise HTTPException(status_code=404, detail="Order not found")
        lines = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).mappings().all()
        return {**dict(o), "lines": [dict(l) for l in lines]}


@router.post("", status_code=201)
def create_order(data: OrderIn, engine: Engine = Depends(get_engine_dep)):
    # Validate required fields
    for field, val in [
        ("customer_name", data.customer_name),
        ("customer_phone", data.customer_phone),
        ("customer_email", data.customer_email),
        ("customer_address", data.customer_address),
    ]:
        if not val or not val.strip():
            raise HTTPException(status_code=422, detail=f"{field} is required")

    if not data.lines:
        raise HTTPException(status_code=422, detail="Order must have at least one line")

    with engine.begin() as conn:
        subtotal = 0
        resolved_lines = []

        for line in data.lines:
            prod = conn.execute(
                select(products).where(products.c.id == line.product_id)
            ).mappings().first()
            if not prod:
                raise HTTPException(status_code=404, detail=f"Product {line.product_id} not found")

            ok, err = check_stock(prod["stock"], line.quantity)
            if not ok:
                raise HTTPException(status_code=400, detail=f"{prod['name']}: {err}")

            line_total = prod["price"] * line.quantity
            subtotal += line_total
            resolved_lines.append({
                "product_id": line.product_id,
                "product_name": prod["name"],
                "quantity": line.quantity,
                "unit_price": prod["price"],
            })

        shipping_fee = calculate_shipping(subtotal)
        total = subtotal + shipping_fee

        order_code = _gen_order_code()
        result = conn.execute(insert(orders).values(
            order_code=order_code,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
            created_at=datetime.utcnow(),
        ))
        order_id = result.inserted_primary_key[0]

        # Deduct stock and insert lines
        for line in resolved_lines:
            conn.execute(insert(order_lines).values(order_id=order_id, **line))
            conn.execute(
                products.update()
                .where(products.c.id == line["product_id"])
                .values(stock=products.c.stock - line["quantity"])
            )

        o = conn.execute(select(orders).where(orders.c.id == order_id)).mappings().first()
        lines_out = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).mappings().all()
        return {**dict(o), "lines": [dict(l) for l in lines_out]}
