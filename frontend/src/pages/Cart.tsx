<<<<<<< HEAD
import { useState } from 'react';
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
=======
import { Link } from 'react-router-dom'
import { useCart } from '../CartContext'
import { formatVND } from '../utils'

const SHIPPING_THRESHOLD = 500_000
const SHIPPING_FEE = 30_000

export default function Cart() {
  const { items, updateQty, removeItem } = useCart()

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : items.length > 0 ? SHIPPING_FEE : 0
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <div style={{ background: '#F5F5F5', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 48 }}>🛒</p>
          <p style={{ fontSize: 16, color: '#555', marginBottom: 16 }}>Giỏ hàng của bạn đang trống</p>
          <Link to="/" style={{ background: '#EE4D2D', color: '#fff', textDecoration: 'none', padding: '10px 24px', borderRadius: 2, fontWeight: 600 }}>Mua sắm ngay</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: '#F5F5F5', minHeight: '100vh', padding: '16px 0' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 16px' }}>
        <h2 style={{ fontFamily: 'Instrument Sans, sans-serif', color: '#212121', marginBottom: 12, fontSize: 18 }}>Giỏ hàng</h2>

        {/* Header row */}
        <div style={{ background: '#fff', padding: '12px 16px', borderRadius: 2, marginBottom: 4, display: 'grid', gridTemplateColumns: '1fr 130px 130px 110px 32px', gap: 8, fontSize: 13, color: '#888', alignItems: 'center' }}>
          <span>Sản phẩm</span>
          <span style={{ textAlign: 'center' }}>Đơn giá</span>
          <span style={{ textAlign: 'center' }}>Số lượng</span>
          <span style={{ textAlign: 'right' }}>Thành tiền</span>
          <span />
        </div>

        {items.map(item => (
          <div key={item.product_id} data-testid={`cart-item-${item.product_id}`} style={{
            background: '#fff', padding: '16px', borderRadius: 2, marginBottom: 4,
            display: 'grid', gridTemplateColumns: '1fr 130px 130px 110px 32px', gap: 8, alignItems: 'center',
          }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ width: 60, height: 60, background: '#f5f5f5', borderRadius: 2, flexShrink: 0, overflow: 'hidden' }}>
                {item.image && <img src={`/api/images/${item.image.replace(/^images\//, '')}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
              </div>
              <span style={{ fontSize: 14, color: '#212121' }}>{item.name}</span>
            </div>
            <span style={{ textAlign: 'center', fontSize: 14, color: '#EE4D2D', fontFamily: 'JetBrains Mono, monospace' }}>
              {formatVND(item.price)}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #ddd', borderRadius: 2, width: 'fit-content', margin: '0 auto' }}>
              <button data-testid={`cart-decrease-${item.product_id}`} onClick={() => updateQty(item.product_id, item.quantity - 1)} style={{ width: 28, height: 28, border: 'none', background: 'none', cursor: 'pointer', fontSize: 14, color: '#555' }}>−</button>
              <span data-testid={`cart-qty-${item.product_id}`} style={{ width: 32, textAlign: 'center', fontSize: 14 }}>{item.quantity}</span>
              <button data-testid={`cart-increase-${item.product_id}`} onClick={() => updateQty(item.product_id, Math.min(item.quantity + 1, item.stock))} disabled={item.quantity >= item.stock} style={{ width: 28, height: 28, border: 'none', background: 'none', cursor: item.quantity >= item.stock ? 'not-allowed' : 'pointer', fontSize: 14, color: '#555', opacity: item.quantity >= item.stock ? 0.4 : 1 }}>+</button>
            </div>
            <span style={{ textAlign: 'right', fontWeight: 700, color: '#EE4D2D', fontFamily: 'JetBrains Mono, monospace', fontSize: 14 }}>
              {formatVND(item.price * item.quantity)}
            </span>
            <button data-testid={`cart-remove-${item.product_id}`} onClick={() => removeItem(item.product_id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', fontSize: 18, padding: 0 }}>✕</button>
          </div>
        ))}

        {/* Summary */}
        <div style={{ background: '#fff', borderRadius: 2, padding: '16px 20px', marginTop: 4 }}>
          {subtotal < SHIPPING_THRESHOLD && items.length > 0 && (
            <p style={{ fontSize: 13, color: '#888', marginBottom: 10, textAlign: 'right' }}>
              Mua thêm <strong style={{ color: '#EE4D2D' }}>{formatVND(SHIPPING_THRESHOLD - subtotal)}</strong> để được miễn phí vận chuyển
            </p>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontSize: 13, color: '#555', textAlign: 'right', lineHeight: 1.8 }}>
              <div>Tạm tính: <span data-testid="cart-subtotal" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(subtotal)}</span></div>
              <div>Vận chuyển: <span data-testid="cart-shipping" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{shipping === 0 ? 'Miễn phí' : formatVND(shipping)}</span></div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, color: '#555', marginBottom: 2 }}>Tổng cộng:</div>
              <span data-testid="cart-total" style={{ fontSize: 26, fontWeight: 700, color: '#EE4D2D', fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(total)}</span>
            </div>
            <Link to="/checkout" data-testid="checkout-btn" style={{
              background: '#EE4D2D', color: '#fff', textDecoration: 'none',
              padding: '13px 36px', borderRadius: 2, fontWeight: 700, fontSize: 15,
            }}>
              Mua hàng ({items.length})
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
>>>>>>> xuanan
