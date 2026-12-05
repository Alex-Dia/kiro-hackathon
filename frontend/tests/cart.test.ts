import { describe, it, expect, beforeEach } from 'vitest'
import { getCart, addToCart, updateCartItem, removeFromCart, clearCart, cartCount } from '../src/cart'

beforeEach(() => {
  clearCart()
})

describe('cart', () => {
  it('starts empty', () => {
    expect(getCart()).toEqual([])
  })

  it('adds an item', () => {
    addToCart({ product_id: 'p1', name: 'Test', price: 100, stock: 10 }, 2)
    const cart = getCart()
    expect(cart).toHaveLength(1)
    expect(cart[0].quantity).toBe(2)
  })

  it('stacks quantity for same product', () => {
    addToCart({ product_id: 'p1', name: 'Test', price: 100, stock: 10 }, 2)
    addToCart({ product_id: 'p1', name: 'Test', price: 100, stock: 10 }, 3)
    expect(getCart()[0].quantity).toBe(5)
  })

  it('removes an item', () => {
    addToCart({ product_id: 'p1', name: 'Test', price: 100, stock: 10 }, 1)
    removeFromCart('p1')
    expect(getCart()).toHaveLength(0)
  })

  it('updates quantity', () => {
    addToCart({ product_id: 'p1', name: 'Test', price: 100, stock: 10 }, 3)
    updateCartItem('p1', 7)
    expect(getCart()[0].quantity).toBe(7)
  })

  it('removes when quantity set to 0', () => {
    addToCart({ product_id: 'p1', name: 'Test', price: 100, stock: 10 }, 3)
    updateCartItem('p1', 0)
    expect(getCart()).toHaveLength(0)
  })

  it('counts total units', () => {
    addToCart({ product_id: 'p1', name: 'A', price: 100, stock: 10 }, 2)
    addToCart({ product_id: 'p2', name: 'B', price: 200, stock: 5 }, 3)
    expect(cartCount(getCart())).toBe(5)
  })
})
