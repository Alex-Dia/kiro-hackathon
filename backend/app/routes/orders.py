import uuid
from fastapi import APIRouter, Request, HTTPException
from sqlalchemy import select, insert, update
from sqlalchemy.engine import Engine
from pydantic import BaseModel
from typing import Optional

from ..db import orders_table, order_lines_table, products_table
from ..rules import calculate_total, validate_stock

router = APIRouter()


class OrderLine(BaseModel):
    product_id: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: list[OrderLine]


class StatusUpdate(BaseModel):
    status: str


@router.get("/orders")
def list_orders(request: Request):
    engine: Engine = request.app.state.engine
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders_table).order_by(orders_table.c.created_at.desc())
        ).mappings().all()
        result = []
        for o in order_rows:
            order = dict(o)
            lines = conn.execute(
                select(order_lines_table).where(order_lines_table.c.order_id == order["id"])
            ).mappings().all()
            order["lines"] = [dict(l) for l in lines]
            result.append(order)
        return result


@router.get("/orders/{order_id}")
def get_order(order_id: int, request: Request):
    engine: Engine = request.app.state.engine
    with engine.connect() as conn:
        order = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).mappings().first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        lines = conn.execute(
            select(order_lines_table).where(order_lines_table.c.order_id == order_id)
        ).mappings().all()
        result = dict(order)
        result["lines"] = [dict(l) for l in lines]
        return result


@router.post("/orders", status_code=201)
def create_order(data: OrderCreate, request: Request):
    engine: Engine = request.app.state.engine
    if not data.lines:
        raise HTTPException(status_code=400, detail="Order must have at least one line")

    with engine.begin() as conn:
        subtotal = 0
        resolved_lines = []
        for line in data.lines:
            product = conn.execute(
                select(products_table).where(products_table.c.id == line.product_id)
            ).mappings().first()
            if not product:
                raise HTTPException(status_code=404, detail=f"Product {line.product_id} not found")
            err = validate_stock(product["stock"], line.quantity)
            if err:
                raise HTTPException(status_code=400, detail=f"{product['name']}: {err}")
            subtotal += product["price"] * line.quantity
            resolved_lines.append({
                "product_id": line.product_id,
                "product_name": product["name"],
                "quantity": line.quantity,
                "unit_price": product["price"],
                "stock": product["stock"],
            })

        shipping_fee, total = calculate_total(subtotal)
        code = "ORD-" + uuid.uuid4().hex[:8].upper()

        result = conn.execute(insert(orders_table).values(
            code=code,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
        ))
        order_id = result.inserted_primary_key[0]

        for line in resolved_lines:
            conn.execute(insert(order_lines_table).values(
                order_id=order_id,
                product_id=line["product_id"],
                product_name=line["product_name"],
                quantity=line["quantity"],
                unit_price=line["unit_price"],
            ))
            conn.execute(
                update(products_table)
                .where(products_table.c.id == line["product_id"])
                .values(stock=line["stock"] - line["quantity"])
            )

    return {"code": code, "total": total, "shipping_fee": shipping_fee, "subtotal": subtotal}


@router.patch("/orders/{order_id}/status")
def update_order_status(order_id: int, body: StatusUpdate, request: Request):
    engine: Engine = request.app.state.engine
    new_status = body.status
    valid_statuses = ["New", "Shipping", "Completed", "Cancelled"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {valid_statuses}")

    with engine.begin() as conn:
        order = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).mappings().first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        old_status = order["status"]

        if new_status == "Cancelled" and old_status != "Cancelled":
            lines = conn.execute(
                select(order_lines_table).where(order_lines_table.c.order_id == order_id)
            ).mappings().all()
            for line in lines:
                product = conn.execute(
                    select(products_table).where(products_table.c.id == line["product_id"])
                ).mappings().first()
                if product:
                    conn.execute(
                        update(products_table)
                        .where(products_table.c.id == line["product_id"])
                        .values(stock=product["stock"] + line["quantity"])
                    )

        conn.execute(
            update(orders_table)
            .where(orders_table.c.id == order_id)
            .values(status=new_status)
        )

    return {"ok": True}


@router.get("/stats")
def get_stats(request: Request):
    engine: Engine = request.app.state.engine
    with engine.connect() as conn:
        all_orders = conn.execute(select(orders_table)).mappings().all()
        active = [o for o in all_orders if o["status"] != "Cancelled"]
        revenue = sum(o["total"] for o in active)
        order_count = len(all_orders)

        low_stock = conn.execute(
            select(products_table).where(products_table.c.stock <= 3)
        ).mappings().all()

        return {
            "revenue": revenue,
            "order_count": order_count,
            "low_stock": [dict(p) for p in low_stock],
        }
