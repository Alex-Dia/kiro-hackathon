import os
from pathlib import Path
<<<<<<< HEAD
from sqlalchemy import create_engine, MetaData, Table, Column, String, Integer, Text, DateTime, func
from sqlalchemy.engine import Engine

# Default DB path relative to repo root (where the app is typically run from)
_REPO_ROOT = Path(__file__).parent.parent.parent
DB_PATH = os.environ.get("DATABASE_URL") or f"sqlite:///{_REPO_ROOT / 'take_ownership.db'}"

def get_engine(db_url: str | None = None) -> Engine:
    url = db_url or DB_PATH
    if url == "sqlite:///:memory:":
        from sqlalchemy.pool import StaticPool
        return create_engine(
            url,
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
    return create_engine(url, connect_args={"check_same_thread": False})

metadata = MetaData()

products_table = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("image", String, nullable=True),
)

orders_table = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=False),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", String, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", DateTime, server_default=func.now()),
)

order_lines_table = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)
=======
from sqlalchemy import create_engine, MetaData, Table, Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.pool import StaticPool

DB_PATH = os.environ.get("DB_PATH", str(Path(__file__).parent.parent / "data" / "shop.db"))

def get_engine(db_path: str = DB_PATH):
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    connect_args = {}
    if db_path == ":memory:":
        connect_args = {"check_same_thread": False}
        return create_engine(
            "sqlite:///:memory:",
            connect_args=connect_args,
            poolclass=StaticPool,
        )
    return create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})

metadata = MetaData()

products = Table(
    "products", metadata,
    Column("id", String(20), primary_key=True),
    Column("name", String(255), nullable=False),
    Column("category", String(50), nullable=False),  # Laptop, Phone, Tablet, Accessory
    Column("grade", String(10), nullable=False),      # A, B, C, Parts
    Column("battery", Integer, nullable=True),         # 0-100, null for Accessory
    Column("price", Integer, nullable=False),          # VND integer
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("image", String(255), nullable=True),       # path relative to seed/
)

orders = Table(
    "orders", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String(20), nullable=False, unique=True),
    Column("customer_name", String(255), nullable=False),
    Column("customer_phone", String(20), nullable=False),
    Column("customer_email", String(255), nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String(20), nullable=False, default="New"),
    Column("created_at", DateTime, nullable=False),
)

order_lines = Table(
    "order_lines", metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String(20), ForeignKey("products.id"), nullable=False),
    Column("product_name", String(255), nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def init_db(engine):
    metadata.create_all(engine)
>>>>>>> xuanan
