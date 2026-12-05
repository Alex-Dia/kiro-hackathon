"""Shipping and stock rules — single source of truth."""

SHIPPING_FREE_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000  # VND


def calculate_shipping(subtotal: int) -> int:
    """Return shipping fee for a given subtotal."""
    if subtotal >= SHIPPING_FREE_THRESHOLD:
        return 0
    return SHIPPING_FEE


def calculate_total(subtotal: int) -> tuple[int, int]:
    """Return (shipping_fee, total) for a given subtotal."""
    shipping = calculate_shipping(subtotal)
    return shipping, subtotal + shipping


def validate_stock(available: int, requested: int) -> str | None:
    """Return an error message if the requested quantity can't be filled, else None."""
    if available <= 0:
        return "Product is out of stock"
    if requested > available:
        return f"Only {available} in stock"
    if requested <= 0:
        return "Quantity must be at least 1"
    return None
