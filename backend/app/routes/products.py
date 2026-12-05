<<<<<<< HEAD
from fastapi import APIRouter, Request, HTTPException
from sqlalchemy import select, insert, update
from sqlalchemy.engine import Engine
from pydantic import BaseModel
from typing import Optional

from ..db import products_table

router = APIRouter()


class ProductCreate(BaseModel):
    id: Optional[str] = None
=======
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.engine import Engine
from sqlalchemy import select, insert, update
from pydantic import BaseModel
from typing import Optional
from ..db import products

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductIn(BaseModel):
>>>>>>> xuanan
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: Optional[str] = None
    image: Optional[str] = None


<<<<<<< HEAD
class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    grade: Optional[str] = None
    battery: Optional[int] = None
    price: Optional[int] = None
    stock: Optional[int] = None
    description: Optional[str] = None
    image: Optional[str] = None


@router.get("/products")
def list_products(request: Request):
    engine: Engine = request.app.state.engine
    with engine.connect() as conn:
        rows = conn.execute(select(products_table)).mappings().all()
        return [dict(r) for r in rows]


@router.get("/products/{product_id}")
def get_product(product_id: str, request: Request):
    engine: Engine = request.app.state.engine
    with engine.connect() as conn:
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
=======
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
>>>>>>> xuanan
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        return dict(row)


<<<<<<< HEAD
@router.post("/products", status_code=201)
def create_product(data: ProductCreate, request: Request):
    import uuid
    engine: Engine = request.app.state.engine
    product_id = data.id or str(uuid.uuid4())[:8]
    with engine.begin() as conn:
        existing = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).first()
        if existing:
            raise HTTPException(status_code=409, detail="Product id already exists")
        conn.execute(insert(products_table).values(
            id=product_id,
            name=data.name,
            category=data.category,
            grade=data.grade,
            battery=data.battery,
            price=data.price,
            stock=data.stock,
            description=data.description,
            image=data.image,
        ))
    return {"id": product_id}


@router.put("/products/{product_id}")
def update_product(product_id: str, data: ProductUpdate, request: Request):
    engine: Engine = request.app.state.engine
    with engine.begin() as conn:
        existing = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).first()
        if not existing:
            raise HTTPException(status_code=404, detail="Product not found")
        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        if updates:
            conn.execute(
                update(products_table).where(products_table.c.id == product_id).values(**updates)
            )
    return {"ok": True}


@router.delete("/products/{product_id}")
def delete_product(product_id: str, request: Request):
    engine: Engine = request.app.state.engine
    with engine.begin() as conn:
        existing = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).first()
        if not existing:
            raise HTTPException(status_code=404, detail="Product not found")
        from sqlalchemy import delete as sa_delete
        conn.execute(sa_delete(products_table).where(products_table.c.id == product_id))
    return {"ok": True}
=======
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
>>>>>>> xuanan
