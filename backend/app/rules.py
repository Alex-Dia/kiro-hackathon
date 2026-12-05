<<<<<<< HEAD
"""Shipping and stock rules — single source of truth."""

SHIPPING_FREE_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000  # VND


def calculate_shipping(subtotal: int) -> int:
    """Return shipping fee for a given subtotal."""
=======
"""Business rules: shipping and stock. These are the single source of truth."""

SHIPPING_FREE_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000              # VND


def calculate_shipping(subtotal: int) -> int:
    """Return shipping fee for the given subtotal (VND integers)."""
>>>>>>> xuanan
    if subtotal >= SHIPPING_FREE_THRESHOLD:
        return 0
    return SHIPPING_FEE


<<<<<<< HEAD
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
=======
def calculate_total(subtotal: int) -> int:
    """Return order total = subtotal + shipping."""
    return subtotal + calculate_shipping(subtotal)


def check_stock(product_stock: int, requested_qty: int) -> tuple[bool, str]:
    """
    Return (ok, error_message).
    ok=True means the quantity can be fulfilled.
    """
    if product_stock <= 0:
        return False, "Product is sold out"
    if requested_qty > product_stock:
        return False, f"Only {product_stock} in stock"
    if requested_qty <= 0:
        return False, "Quantity must be at least 1"
    return True, ""
>>>>>>> xuanan
