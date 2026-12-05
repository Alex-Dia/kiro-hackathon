from sqlalchemy import (
    Table, Column, String, Integer, Float, Boolean, Text, DateTime, ForeignKey
)
from sqlalchemy import MetaData

metadata = MetaData()

products = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Float, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=False, default=""),
    Column("image", String, nullable=True),
)

orders = Table(
    "orders",
    metadata,
    Column("id", String, primary_key=True),
    Column("code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", String, nullable=False),
    Column("subtotal", Float, nullable=False),
    Column("shipping_fee", Float, nullable=False),
    Column("total", Float, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=False),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", String, primary_key=True),
    Column("order_id", String, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String, ForeignKey("products.id"), nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Float, nullable=False),
)
