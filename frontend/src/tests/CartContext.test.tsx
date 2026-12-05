import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CartProvider, useCart } from '../CartContext'

function CartCounter() {
  const { totalCount, addItem, items } = useCart()
  return (
    <div>
      <span data-testid="count">{totalCount}</span>
      <button onClick={() => addItem({ product_id: 1, name: 'Test', price: 100, image: null, stock: 5 }, 2)}>
        Add 2
      </button>
      <button onClick={() => addItem({ product_id: 1, name: 'Test', price: 100, image: null, stock: 5 }, 1)}>
        Add 1 more
      </button>
    </div>
  )
}

describe('CartContext', () => {
  it('starts at 0', () => {
    render(<CartProvider><CartCounter /></CartProvider>)
    expect(screen.getByTestId('count').textContent).toBe('0')
  })

  it('adds items and counts units', () => {
    render(<CartProvider><CartCounter /></CartProvider>)
    fireEvent.click(screen.getByText('Add 2'))
    expect(screen.getByTestId('count').textContent).toBe('2')
  })

  it('adds to existing item quantity', () => {
    render(<CartProvider><CartCounter /></CartProvider>)
    fireEvent.click(screen.getByText('Add 2'))
    fireEvent.click(screen.getByText('Add 1 more'))
    expect(screen.getByTestId('count').textContent).toBe('3')
  })
})
