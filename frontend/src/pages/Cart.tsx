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
