export interface CartItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  stock: number;
}

const CART_KEY = 'take_ownership_cart';

export function getCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity: number): CartItem[] {
  const cart = getCart();
  const idx = cart.findIndex(c => c.product_id === item.product_id);
  if (idx >= 0) {
    cart[idx].quantity = Math.min(cart[idx].quantity + quantity, item.stock);
  } else {
    cart.push({ ...item, quantity });
  }
  saveCart(cart);
  return cart;
}

export function updateCartItem(product_id: string, quantity: number): CartItem[] {
  const cart = getCart();
  const idx = cart.findIndex(c => c.product_id === product_id);
  if (idx >= 0) {
    if (quantity <= 0) {
      cart.splice(idx, 1);
    } else {
      cart[idx].quantity = quantity;
    }
  }
  saveCart(cart);
  return cart;
}

export function removeFromCart(product_id: string): CartItem[] {
  const cart = getCart().filter(c => c.product_id !== product_id);
  saveCart(cart);
  return cart;
}

export function clearCart(): void {
  localStorage.removeItem(CART_KEY);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}
