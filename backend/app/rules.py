"""Business rules: shipping and stock. These are the single source of truth."""

SHIPPING_FREE_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000              # VND


def calculate_shipping(subtotal: int) -> int:
    """Return shipping fee for the given subtotal (VND integers)."""
    if subtotal >= SHIPPING_FREE_THRESHOLD:
        return 0
    return SHIPPING_FEE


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
