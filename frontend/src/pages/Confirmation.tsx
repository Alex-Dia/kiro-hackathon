import { useLocation, Link } from 'react-router-dom'
import type { Order } from '../api'
import { formatVND } from '../utils'

export default function Confirmation() {
  const location = useLocation()
  const order: Order | undefined = location.state?.order

  if (!order) {
    return (
      <main style={{ maxWidth: 560, margin: '40px auto', padding: '0 16px', textAlign: 'center' }}>
        <p>No order found. <Link to="/">Go back to shop</Link></p>
      </main>
    )
  }

  return (
    <main style={{ maxWidth: 560, margin: '40px auto', padding: '0 16px' }}>
      <div style={{ background: '#fff', borderRadius: 10, padding: 32, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
        <h2 style={{ fontFamily: 'Instrument Sans, sans-serif', color: '#073B4C', marginBottom: 8 }}>Order placed!</h2>
        <p style={{ color: '#555', marginBottom: 20 }}>Thank you, {order.customer_name}.</p>
        <div style={{ background: '#f0f4f5', borderRadius: 8, padding: 16, marginBottom: 20, textAlign: 'left' }}>
          <p style={{ margin: '0 0 6px' }}>
            <strong>Order code:</strong>{' '}
            <span data-testid="order-code" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 18, color: '#073B4C' }}>
              {order.order_code}
            </span>
          </p>
          <p style={{ margin: '0 0 6px' }}>
            <strong>Total:</strong>{' '}
            <span data-testid="order-total" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(order.total)}</span>
          </p>
          <p style={{ margin: 0 }}><strong>Status:</strong> {order.status}</p>
        </div>
        <Link to="/" style={{
          display: 'inline-block',
          background: '#06D6A0',
          color: '#073B4C',
          textDecoration: 'none',
          padding: '12px 28px',
          borderRadius: 8,
          fontWeight: 700,
        }}>
          Back to shop
        </Link>
      </div>
    </main>
  )
}
