"""Tests for stock rules: can't buy sold-out, can't exceed stock."""
import pytest


ORDER_PAYLOAD = {
    "customer_name": "Test User",
    "customer_phone": "0901234567",
    "customer_email": "test@example.com",
    "customer_address": "123 Test St",
}


def test_buy_in_stock_product(client):
    # d09 is USB-C Charger with stock=30
    res = client.post("/api/orders", json={
        **ORDER_PAYLOAD,
        "lines": [{"product_id": "d09", "quantity": 1}],
    })
    assert res.status_code == 201
    data = res.json()
    assert data["status"] == "New"
    # Stock should decrement
    product = client.get("/api/products/d09").json()
    assert product["stock"] == 29


def test_cannot_buy_sold_out_product(client):
    # d03 (Dell XPS 13) has stock=0
    res = client.post("/api/orders", json={
        **ORDER_PAYLOAD,
        "lines": [{"product_id": "d03", "quantity": 1}],
    })
    assert res.status_code == 400
    assert "sold out" in res.json()["detail"].lower()


def test_cannot_exceed_stock(client):
    # d04 (iPhone 13 Pro) has stock=3
    res = client.post("/api/orders", json={
        **ORDER_PAYLOAD,
        "lines": [{"product_id": "d04", "quantity": 4}],
    })
    assert res.status_code == 400
    assert "stock" in res.json()["detail"].lower()


def test_buy_exact_stock(client):
    # d04 has stock=3; buy exactly 3
    res = client.post("/api/orders", json={
        **ORDER_PAYLOAD,
        "lines": [{"product_id": "d04", "quantity": 3}],
    })
    assert res.status_code == 201
    product = client.get("/api/products/d04").json()
    assert product["stock"] == 0


def test_stock_restored_on_cancel(client):
    # Buy 2 of d09, then cancel
    res = client.post("/api/orders", json={
        **ORDER_PAYLOAD,
        "lines": [{"product_id": "d09", "quantity": 2}],
    })
    assert res.status_code == 201
    order_id = res.json()["id"]
    stock_after_buy = client.get("/api/products/d09").json()["stock"]

    # Cancel the order
    cancel_res = client.put(f"/api/orders/{order_id}/status", json={"status": "Cancelled"})
    assert cancel_res.status_code == 200

    stock_after_cancel = client.get("/api/products/d09").json()["stock"]
    assert stock_after_cancel == stock_after_buy + 2
