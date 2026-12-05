"""Tests for shipping fee calculation."""
import pytest
from backend.main import calc_shipping


def test_free_shipping_at_500000():
    assert calc_shipping(500000) == 0.0


def test_free_shipping_above_500000():
    assert calc_shipping(600000) == 0.0
    assert calc_shipping(14900000) == 0.0


def test_shipping_fee_below_500000():
    assert calc_shipping(499999) == 30000.0
    assert calc_shipping(0) == 30000.0
    assert calc_shipping(190000) == 30000.0


def test_shipping_exact_boundary():
    assert calc_shipping(500000) == 0.0
    assert calc_shipping(499999) == 30000.0
