<<<<<<< HEAD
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
=======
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
>>>>>>> xuanan
    product_id: str
    quantity: int


<<<<<<< HEAD
class OrderCreate(BaseModel):
=======
class OrderIn(BaseModel):
>>>>>>> xuanan
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
<<<<<<< HEAD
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
=======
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
>>>>>>> xuanan

    with engine.begin() as conn:
        subtotal = 0
        resolved_lines = []
<<<<<<< HEAD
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
=======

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
>>>>>>> xuanan
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
<<<<<<< HEAD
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
=======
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
>>>>>>> xuanan
