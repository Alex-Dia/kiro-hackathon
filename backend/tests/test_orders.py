"""Integration tests for order creation via the API."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import insert
from backend.app.db import get_engine, init_db, products as products_table
from backend.app.main import app
from backend.seed import seed_products


@pytest.fixture(scope="module")
def client():
    import os
    os.environ["DB_PATH"] = ":memory:"
    # Reinitialize engine with in-memory DB
    from backend.app import main as main_module
    from backend.app.db import get_engine, init_db
    engine = get_engine(":memory:")
    main_module.engine = engine
    init_db(engine)
    seed_products(engine)
    with TestClient(app) as c:
        yield c


def test_list_products(client):
    r = client.get("/api/products")
    assert r.status_code == 200
    assert len(r.json()) == 10


def test_create_order_success(client):
    # Get a product with stock
    products = client.get("/api/products").json()
    p = next(p for p in products if p["stock"] > 0)
    payload = {
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test Street",
        "lines": [{"product_id": p["id"], "quantity": 1}],
    }
    r = client.post("/api/orders", json=payload)
    assert r.status_code == 201
    data = r.json()
    assert data["order_code"].startswith("TO-")
    assert data["status"] == "New"
    assert len(data["lines"]) == 1


def test_order_reduces_stock(client):
    products = client.get("/api/products").json()
    p = next(p for p in products if p["stock"] >= 2)
    original_stock = p["stock"]
    payload = {
        "customer_name": "Test User",
        "customer_phone": "0987654321",
        "customer_email": "user@test.com",
        "customer_address": "456 Test Ave",
        "lines": [{"product_id": p["id"], "quantity": 1}],
    }
    client.post("/api/orders", json=payload)
    updated = client.get(f"/api/products/{p['id']}").json()
    assert updated["stock"] == original_stock - 1


def test_order_over_stock_rejected(client):
    products = client.get("/api/products").json()
    p = next(p for p in products if p["stock"] >= 1)
    payload = {
        "customer_name": "Test User",
        "customer_phone": "0987654321",
        "customer_email": "user@test.com",
        "customer_address": "456 Test Ave",
        "lines": [{"product_id": p["id"], "quantity": 999}],
    }
    r = client.post("/api/orders", json=payload)
    assert r.status_code == 400


def test_order_missing_field_rejected(client):
    products = client.get("/api/products").json()
    p = products[0]
    payload = {
        "customer_name": "",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Test Street",
        "lines": [{"product_id": p["id"], "quantity": 1}],
    }
    r = client.post("/api/orders", json=payload)
    assert r.status_code == 422


def test_shipping_free_on_large_order(client):
    products = client.get("/api/products").json()
    # Find a product with price >= 500000
    expensive = [p for p in products if p["price"] >= 500_000 and p["stock"] > 0]
    if not expensive:
        pytest.skip("No expensive product available")
    p = expensive[0]
    payload = {
        "customer_name": "Rich User",
        "customer_phone": "0901234567",
        "customer_email": "rich@test.com",
        "customer_address": "789 Rich Ave",
        "lines": [{"product_id": p["id"], "quantity": 1}],
    }
    r = client.post("/api/orders", json=payload)
    assert r.status_code == 201
    assert r.json()["shipping_fee"] == 0
