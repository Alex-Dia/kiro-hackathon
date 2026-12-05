from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.engine import Engine
from sqlalchemy import select, insert, update
from pydantic import BaseModel
from typing import Optional
from ..db import products

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: Optional[str] = None
    image: Optional[str] = None


def get_engine_dep():
    from ..main import engine
    return engine


@router.get("")
def list_products(engine: Engine = Depends(get_engine_dep)):
    with engine.connect() as conn:
        rows = conn.execute(select(products).order_by(products.c.id)).mappings().all()
        return [dict(r) for r in rows]


@router.get("/{product_id}")
def get_product(product_id: str, engine: Engine = Depends(get_engine_dep)):
    with engine.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        return dict(row)


@router.post("", status_code=201)
def create_product(data: ProductIn, engine: Engine = Depends(get_engine_dep)):
    with engine.begin() as conn:
        import uuid
        new_id = "p" + str(uuid.uuid4())[:8]
        conn.execute(insert(products).values(id=new_id, **data.model_dump()))
        row = conn.execute(select(products).where(products.c.id == new_id)).mappings().first()
        return dict(row)


@router.put("/{product_id}")
def update_product(product_id: str, data: ProductIn, engine: Engine = Depends(get_engine_dep)):
    with engine.begin() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(update(products).where(products.c.id == product_id).values(**data.model_dump()))
        updated = conn.execute(select(products).where(products.c.id == product_id)).mappings().first()
        return dict(updated)
