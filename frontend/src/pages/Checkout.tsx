<<<<<<< HEAD
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCart, clearCart } from '../cart';
import { api } from '../api';
import { formatMoney } from '../format';

const SHIPPING_FREE = 500_000;
const SHIPPING_FEE = 30_000;

function validatePhone(phone: string): string | null {
  if (!phone) return 'Phone number is required';
  if (!/^0\d{9}$/.test(phone)) return 'Phone must be 10 digits starting with 0';
  return null;
}

function validateEmail(email: string): string | null {
  if (!email) return 'Email is required';
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) return 'Invalid email address';
  return null;
}

export function Checkout() {
  const navigate = useNavigate();
  const cart = getCart();

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_address: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = cart.length > 0 ? (subtotal >= SHIPPING_FREE ? 0 : SHIPPING_FEE) : 0;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return (
      <div style={{ maxWidth: '500px', margin: '64px auto', textAlign: 'center', padding: '24px' }}>
        <h2 style={{ marginBottom: '12px' }}>Nothing to checkout</h2>
        <button onClick={() => navigate('/')} style={btnPrimary}>Go shopping</button>
      </div>
    );
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.customer_name.trim()) e.customer_name = 'Name is required';
    const phoneErr = validatePhone(form.customer_phone);
    if (phoneErr) e.customer_phone = phoneErr;
    const emailErr = validateEmail(form.customer_email);
    if (emailErr) e.customer_email = emailErr;
    if (!form.customer_address.trim()) e.customer_address = 'Address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setApiError('');
    try {
      const result = await api.createOrder({
        ...form,
        lines: cart.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      clearCart();
      window.dispatchEvent(new Event('cart-updated'));
      navigate('/confirmation', { state: result });
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Order failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function field(name: keyof typeof form, label: string, type = 'text') {
    return (
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontWeight: 600, marginBottom: '6px', fontSize: '0.9rem' }}>
          {label}
        </label>
        <input
          type={type}
          value={form[name]}
          onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
          style={{
            width: '100%',
            padding: '10px 14px',
            border: `1.5px solid ${errors[name] ? '#EF476F' : '#e0e8ea'}`,
            borderRadius: '8px',
            fontSize: '0.95rem',
            color: '#073B4C',
            outline: 'none',
          }}
        />
        {errors[name] && <div style={{ color: '#EF476F', fontSize: '0.8rem', marginTop: '4px' }}>{errors[name]}</div>}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ marginBottom: '24px' }}>Checkout</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px' }}>
        <div>
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)' }}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>Contact information</h2>
            <form onSubmit={handleSubmit} noValidate>
              {field('customer_name', 'Full name')}
              {field('customer_phone', 'Phone number', 'tel')}
              {field('customer_email', 'Email', 'email')}
              {field('customer_address', 'Delivery address')}

              {apiError && (
                <div style={{ color: '#EF476F', background: '#fff0f3', border: '1px solid #EF476F', borderRadius: '8px', padding: '12px', marginBottom: '16px', fontSize: '0.9rem' }}>
                  {apiError}
                </div>
              )}

              <button type="submit" disabled={submitting} style={{ ...btnPrimary, width: '100%', opacity: submitting ? 0.7 : 1 }}>
                {submitting ? 'Placing order...' : 'Place order'}
              </button>
            </form>
          </div>
        </div>

        {/* Order summary */}
        <div>
          <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)' }}>
            <h2 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Order summary</h2>
            {cart.map(item => (
              <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem' }}>
                <span style={{ color: '#5a7a85' }}>{item.name} × {item.quantity}</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(item.price * item.quantity)}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid #f0f4f5', paddingTop: '12px', marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#5a7a85', fontSize: '0.9rem' }}>
                <span>Subtotal</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: '#5a7a85', fontSize: '0.9rem' }}>
                <span>Shipping</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', color: shipping === 0 ? '#06D6A0' : undefined }}>
                  {shipping === 0 ? 'Free' : formatMoney(shipping)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>Total</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const btnPrimary: React.CSSProperties = {
  padding: '12px 28px',
  background: '#073B4C',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  fontWeight: 700,
  cursor: 'pointer',
  fontSize: '0.95rem',
};
=======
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
>>>>>>> xuanan
