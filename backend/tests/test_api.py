"""Integration tests for the API using an in-memory database."""
import pytest
from fastapi.testclient import TestClient
from backend.app.main import create_app
from backend.app.db import get_engine, metadata, products_table
from sqlalchemy import insert


@pytest.fixture
def client():
    # Single engine for both setup and app — avoids :memory: isolation issue
    engine = get_engine("sqlite:///:memory:")
    metadata.create_all(engine)
    with engine.begin() as conn:
        conn.execute(insert(products_table).values(
            id="t01", name="Test Laptop", category="laptop",
            grade="A", battery=90, price=10_000_000, stock=5,
            description="Test", image=None
        ))
        conn.execute(insert(products_table).values(
            id="t02", name="Test Phone", category="dien-thoai",
            grade="B", battery=80, price=200_000, stock=0,
            description="Test phone", image=None
        ))
    app = create_app(engine=engine)
    return TestClient(app)


def test_list_products(client):
    r = client.get("/api/products")
    assert r.status_code == 200
    assert len(r.json()) >= 2


def test_get_product(client):
    r = client.get("/api/products/t01")
    assert r.status_code == 200
    assert r.json()["name"] == "Test Laptop"


def test_create_order_ok(client):
    r = client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Main St",
        "lines": [{"product_id": "t01", "quantity": 1}]
    })
    assert r.status_code == 201
    assert "code" in r.json()


def test_create_order_out_of_stock(client):
    r = client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Main St",
        "lines": [{"product_id": "t02", "quantity": 1}]
    })
    assert r.status_code == 400


def test_create_order_exceeds_stock(client):
    r = client.post("/api/orders", json={
        "customer_name": "Test User",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Main St",
        "lines": [{"product_id": "t01", "quantity": 100}]
    })
    assert r.status_code == 400
