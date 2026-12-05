<<<<<<< HEAD
"""Tests for shipping and stock rules."""
import pytest
from backend.app.rules import calculate_shipping, calculate_total, validate_stock


class TestShipping:
=======
"""Tests for shipping and stock business rules."""
import pytest
from backend.app.rules import calculate_shipping, calculate_total, check_stock


# --- Shipping tests ---

class TestCalculateShipping:
>>>>>>> xuanan
    def test_free_at_threshold(self):
        assert calculate_shipping(500_000) == 0

    def test_free_above_threshold(self):
        assert calculate_shipping(600_000) == 0

    def test_fee_below_threshold(self):
        assert calculate_shipping(499_999) == 30_000

    def test_fee_zero_subtotal(self):
        assert calculate_shipping(0) == 30_000

<<<<<<< HEAD
    def test_total_with_shipping(self):
        shipping, total = calculate_total(100_000)
        assert shipping == 30_000
        assert total == 130_000

    def test_total_free_shipping(self):
        shipping, total = calculate_total(500_000)
        assert shipping == 0
        assert total == 500_000


class TestStock:
    def test_out_of_stock(self):
        assert validate_stock(0, 1) is not None

    def test_exceeds_stock(self):
        assert validate_stock(2, 3) is not None

    def test_exact_stock(self):
        assert validate_stock(3, 3) is None

    def test_valid_quantity(self):
        assert validate_stock(10, 5) is None

    def test_zero_quantity(self):
        assert validate_stock(5, 0) is not None

    def test_negative_quantity(self):
        assert validate_stock(5, -1) is not None
=======
    def test_fee_one_vnd(self):
        assert calculate_shipping(1) == 30_000

    def test_free_exact_large(self):
        assert calculate_shipping(1_000_000) == 0


class TestCalculateTotal:
    def test_total_with_shipping(self):
        assert calculate_total(400_000) == 430_000

    def test_total_free_shipping(self):
        assert calculate_total(500_000) == 500_000

    def test_total_zero(self):
        assert calculate_total(0) == 30_000


# --- Stock tests ---

class TestCheckStock:
    def test_ok(self):
        ok, err = check_stock(5, 3)
        assert ok is True
        assert err == ""

    def test_exact_stock(self):
        ok, err = check_stock(3, 3)
        assert ok is True

    def test_sold_out(self):
        ok, err = check_stock(0, 1)
        assert ok is False
        assert "sold out" in err.lower()

    def test_over_stock(self):
        ok, err = check_stock(2, 5)
        assert ok is False
        assert "2" in err

    def test_zero_quantity(self):
        ok, err = check_stock(5, 0)
        assert ok is False

    def test_negative_quantity(self):
        ok, err = check_stock(5, -1)
        assert ok is False
>>>>>>> xuanan
