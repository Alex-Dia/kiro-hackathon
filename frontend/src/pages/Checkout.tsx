import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { createOrder } from '../api'; import type { Order } from '../api'
import { formatVND } from '../utils'

const SHIPPING_THRESHOLD = 500_000
const SHIPPING_FEE = 30_000

export default function Checkout() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = items.length > 0 ? (subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE) : 0
  const total = subtotal + shipping

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.phone.trim()) e.phone = 'Phone is required'
    if (!form.email.trim()) e.email = 'Email is required'
    if (!form.address.trim()) e.address = 'Address is required'
    return e
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setSubmitting(true)
    setApiError('')
    try {
      const order = await createOrder({
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email,
        customer_address: form.address,
        lines: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
      })
      clearCart()
      navigate('/confirmation', { state: { order } })
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Order failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    navigate('/')
    return null
  }

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 6,
    border: '1px solid #cdd8db',
    fontSize: 14,
    boxSizing: 'border-box' as const,
  }
  const labelStyle = { fontSize: 14, fontWeight: 600, color: '#073B4C', display: 'block', marginBottom: 4 }
  const errorStyle = { color: '#EF476F', fontSize: 13, marginTop: 2 }

  return (
    <main style={{ maxWidth: 560, margin: '0 auto', padding: '24px 16px' }}>
      <h2 style={{ fontFamily: 'Instrument Sans, sans-serif', color: '#073B4C', marginBottom: 24 }}>Checkout</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Full name</label>
          <input data-testid="checkout-name" style={inputStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          {errors.name && <p style={errorStyle}>{errors.name}</p>}
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Phone number</label>
          <input data-testid="checkout-phone" style={inputStyle} value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          {errors.phone && <p style={errorStyle}>{errors.phone}</p>}
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Email</label>
          <input data-testid="checkout-email" type="email" style={inputStyle} value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          {errors.email && <p style={errorStyle}>{errors.email}</p>}
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Delivery address</label>
          <input data-testid="checkout-address" style={inputStyle} value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
          {errors.address && <p style={errorStyle}>{errors.address}</p>}
        </div>

        <div style={{ background: '#f0f4f5', borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span>Subtotal</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span>Shipping</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{shipping === 0 ? 'Free' : formatVND(shipping)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            <span>Total</span>
            <span data-testid="checkout-total" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(total)}</span>
          </div>
        </div>

        {apiError && <p style={{ color: '#EF476F', marginBottom: 12 }}>{apiError}</p>}

        <button
          data-testid="place-order-btn"
          type="submit"
          disabled={submitting}
          style={{
            width: '100%',
            background: submitting ? '#ccc' : '#06D6A0',
            color: '#073B4C',
            border: 'none',
            borderRadius: 8,
            padding: '14px',
            fontSize: 16,
            fontWeight: 700,
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </main>
  )
}
