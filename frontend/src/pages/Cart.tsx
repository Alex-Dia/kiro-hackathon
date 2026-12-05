import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartItem, getCart, updateCartItem, removeFromCart } from '../cart';
import { formatMoney } from '../format';
import { api } from '../api';

const SHIPPING_FREE = 500_000;
const SHIPPING_FEE = 30_000;

export function Cart() {
  const [items, setItems] = useState<CartItem[]>(getCart());
  const navigate = useNavigate();

  function refresh(newItems: CartItem[]) {
    setItems(newItems);
    window.dispatchEvent(new Event('cart-updated'));
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal >= SHIPPING_FREE ? 0 : (items.length > 0 ? SHIPPING_FEE : 0);
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '64px auto', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🛒</div>
        <h2 style={{ marginBottom: '12px' }}>Your cart is empty</h2>
        <button onClick={() => navigate('/')} style={btnPrimary}>Browse devices</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ marginBottom: '24px' }}>Cart</h1>

      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)', overflow: 'hidden', marginBottom: '24px' }}>
        {items.map((item, i) => (
          <div key={item.product_id} style={{
            display: 'grid',
            gridTemplateColumns: '64px 1fr auto auto',
            gap: '16px',
            alignItems: 'center',
            padding: '16px 20px',
            borderBottom: i < items.length - 1 ? '1px solid #f0f4f5' : 'none',
          }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '8px', overflow: 'hidden', background: '#f0f4f5' }}>
              {item.image ? (
                <img src={api.imageUrl(item.image)} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📦</div>}
            </div>

            <div>
              <div style={{ fontWeight: 600, marginBottom: '4px' }}>{item.name}</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem', color: '#5a7a85' }}>{formatMoney(item.price)}</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #e0e8ea', borderRadius: '8px', overflow: 'hidden' }}>
              <button
                onClick={() => refresh(updateCartItem(item.product_id, item.quantity - 1))}
                style={{ padding: '6px 12px', border: 'none', background: '#f0f4f5', cursor: 'pointer' }}
              >−</button>
              <span style={{ padding: '6px 12px', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>{item.quantity}</span>
              <button
                onClick={() => refresh(updateCartItem(item.product_id, Math.min(item.stock, item.quantity + 1)))}
                style={{ padding: '6px 12px', border: 'none', background: '#f0f4f5', cursor: 'pointer' }}
              >+</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                {formatMoney(item.price * item.quantity)}
              </span>
              <button
                onClick={() => refresh(removeFromCart(item.product_id))}
                style={{ background: 'none', border: 'none', color: '#EF476F', cursor: 'pointer', fontSize: '0.8rem' }}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#5a7a85' }}>
          <span>Subtotal</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(subtotal)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: '#5a7a85' }}>
          <span>Shipping</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', color: shipping === 0 ? '#06D6A0' : undefined }}>
            {shipping === 0 ? 'Free' : formatMoney(shipping)}
          </span>
        </div>
        <div style={{ borderTop: '1px solid #f0f4f5', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
          <span>Total</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(total)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={() => navigate('/')} style={btnSecondary}>Continue shopping</button>
        <button onClick={() => navigate('/checkout')} style={btnPrimary}>Checkout</button>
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

const btnSecondary: React.CSSProperties = {
  padding: '12px 28px',
  background: '#f0f4f5',
  color: '#073B4C',
  border: 'none',
  borderRadius: '8px',
  fontWeight: 600,
  cursor: 'pointer',
  fontSize: '0.95rem',
};
