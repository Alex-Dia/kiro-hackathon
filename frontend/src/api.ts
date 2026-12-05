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
