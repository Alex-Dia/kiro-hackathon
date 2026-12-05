import { createContext, useContext, useState, ReactNode } from 'react'

export interface CartItem {
  product_id: string
  name: string
  price: number
  image: string | null
  stock: number
  quantity: number
}

interface CartContextValue {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'quantity'>, qty?: number) => void
  updateQty: (product_id: string, qty: number) => void
  removeItem: (product_id: string) => void
  clearCart: () => void
  totalCount: number
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  function addItem(item: Omit<CartItem, 'quantity'>, qty = 1) {
    setItems(prev => {
      const existing = prev.find(i => i.product_id === item.product_id)
      if (existing) {
        return prev.map(i =>
          i.product_id === item.product_id
            ? { ...i, quantity: Math.min(i.quantity + qty, i.stock) }
            : i
        )
      }
      return [...prev, { ...item, quantity: qty }]
    })
  }

  function updateQty(product_id: string, qty: number) {
    if (qty <= 0) {
      removeItem(product_id)
      return
    }
    setItems(prev =>
      prev.map(i => (i.product_id === product_id ? { ...i, quantity: qty } : i))
    )
  }

  function removeItem(product_id: string) {
    setItems(prev => prev.filter(i => i.product_id !== product_id))
  }

  function clearCart() {
    setItems([])
  }

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clearCart, totalCount }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
