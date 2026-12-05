<<<<<<< HEAD
const BASE = 'http://localhost:8000/api';

export interface Product {
  id: string;
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  description?: string;
  image?: string;
}

export interface OrderLine {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
  lines: OrderLine[];
}

export interface OrderCreateResult {
  code: string;
  total: number;
  shipping_fee: number;
  subtotal: number;
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || res.statusText);
  }
  return res.json();
}

export const api = {
  getProducts: () =>
    fetch(`${BASE}/products`).then(r => json<Product[]>(r)),

  getProduct: (id: string) =>
    fetch(`${BASE}/products/${id}`).then(r => json<Product>(r)),

  createProduct: (data: Omit<Product, 'id'> & { id?: string }) =>
    fetch(`${BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => json<{ id: string }>(r)),

  updateProduct: (id: string, data: Partial<Product>) =>
    fetch(`${BASE}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => json<{ ok: boolean }>(r)),

  deleteProduct: (id: string) =>
    fetch(`${BASE}/products/${id}`, { method: 'DELETE' }).then(r => json<{ ok: boolean }>(r)),

  getOrders: () =>
    fetch(`${BASE}/orders`).then(r => json<Order[]>(r)),

  createOrder: (data: {
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    customer_address: string;
    lines: { product_id: string; quantity: number }[];
  }) =>
    fetch(`${BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(r => json<OrderCreateResult>(r)),

  updateOrderStatus: (id: number, status: string) =>
    fetch(`${BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).then(r => json<{ ok: boolean }>(r)),

  getStats: () =>
    fetch(`${BASE}/stats`).then(r => json<{ revenue: number; order_count: number; low_stock: Product[] }>(r)),

  imageUrl: (image: string | undefined) => {
    if (!image) return '';
    // image is like "images/macbook-air-m1.jpg"
    const filename = image.replace(/^images\//, '');
    return `http://localhost:8000/api/images/${filename}`;
  },
};
=======
const BASE = '/api'

export interface Product {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string | null
  image: string | null
}

export interface OrderLine {
  id: number
  order_id: number
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: number
  order_code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  shipping_fee: number
  total: number
  status: string
  created_at: string
  lines: OrderLine[]
}

export interface OrderIn {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: { product_id: string; quantity: number }[]
}

export async function fetchProducts(): Promise<Product[]> {
  const r = await fetch(`${BASE}/products`)
  if (!r.ok) throw new Error('Failed to load products')
  return r.json()
}

export async function fetchProduct(id: string): Promise<Product> {
  const r = await fetch(`${BASE}/products/${id}`)
  if (!r.ok) throw new Error('Product not found')
  return r.json()
}

export async function createProduct(data: Omit<Product, 'id'>): Promise<Product> {
  const r = await fetch(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!r.ok) throw new Error('Failed to create product')
  return r.json()
}

export async function updateProduct(id: string, data: Omit<Product, 'id'>): Promise<Product> {
  const r = await fetch(`${BASE}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!r.ok) throw new Error('Failed to update product')
  return r.json()
}

export async function fetchOrders(): Promise<Order[]> {
  const r = await fetch(`${BASE}/orders`)
  if (!r.ok) throw new Error('Failed to load orders')
  return r.json()
}

export async function createOrder(data: OrderIn): Promise<Order> {
  const r = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!r.ok) {
    const err = await r.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || 'Failed to create order')
  }
  return r.json()
}
>>>>>>> xuanan
