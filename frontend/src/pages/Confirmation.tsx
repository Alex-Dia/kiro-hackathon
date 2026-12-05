<<<<<<< HEAD
import { useLocation, useNavigate } from 'react-router-dom';
import { formatMoney } from '../format';

interface OrderResult {
  code: string;
  total: number;
  shipping_fee: number;
  subtotal: number;
}

export function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state as OrderResult | null;

  if (!result) {
    return (
      <div style={{ maxWidth: '500px', margin: '64px auto', textAlign: 'center', padding: '24px' }}>
        <h2>No order found.</h2>
        <button onClick={() => navigate('/')} style={btnPrimary}>Go home</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '560px', margin: '64px auto', padding: '24px' }}>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '40px',
        boxShadow: '0 4px 20px rgba(7,59,76,0.1)',
        textAlign: 'center',
      }}>
        <div style={{ width: '64px', height: '64px', background: '#06D6A0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.8rem' }}>
          ✓
        </div>
        <h1 style={{ fontSize: '1.6rem', marginBottom: '8px' }}>Order placed!</h1>
        <p style={{ color: '#5a7a85', marginBottom: '24px' }}>
          We'll contact you to confirm delivery.
        </p>

        <div style={{ background: '#f0f4f5', borderRadius: '10px', padding: '20px', marginBottom: '24px' }}>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ color: '#5a7a85', fontSize: '0.8rem', marginBottom: '4px' }}>Order code</div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: '1.2rem', color: '#073B4C' }}>
              {result.code}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#5a7a85', marginBottom: '6px' }}>
            <span>Subtotal</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(result.subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#5a7a85', marginBottom: '10px' }}>
            <span>Shipping</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', color: result.shipping_fee === 0 ? '#06D6A0' : undefined }}>
              {result.shipping_fee === 0 ? 'Free' : formatMoney(result.shipping_fee)}
            </span>
          </div>
          <div style={{ borderTop: '1px solid #d8e2e5', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem' }}>
            <span>Total</span>
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(result.total)}</span>
          </div>
        </div>

        <button onClick={() => navigate('/')} style={{ ...btnPrimary, width: '100%' }}>
          Continue shopping
        </button>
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
>>>>>>> xuanan
