import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchProduct } from '../api'; import type { Product } from '../api'
import { useCart } from '../CartContext'
import BatteryBar from '../components/BatteryBar'
import { formatVND } from '../utils'

const GRADE_INFO: Record<string, { label: string; color: string; desc: string }> = {
  A: { label: 'Như mới', color: '#06D6A0', desc: 'Gần như không có vết xước, pin còn rất tốt.' },
  B: { label: 'Mòn nhẹ', color: '#FFC145', desc: 'Có vài vết xước nhỏ nhưng hoạt động hoàn hảo.' },
  C: { label: 'Mòn rõ', color: '#F78C6B', desc: 'Vết xước rõ, vẫn hoạt động tốt, giá tốt nhất.' },
  Parts: { label: 'Linh kiện', color: '#EF476F', desc: 'Dùng để lấy linh kiện, không đảm bảo hoạt động.' },
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    if (id) fetchProduct(id).then(setProduct).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#888' }}>Đang tải...</div>
  if (!product) return <div style={{ padding: 40, textAlign: 'center', color: '#888' }}>Không tìm thấy sản phẩm.</div>

  const soldOut = product.stock === 0
  const imageUrl = product.image
    ? `/api/images/${product.image.replace(/^images\//, '').replace(/^images\\/, '')}`
    : null
  const grade = GRADE_INFO[product.grade]

  function handleAddToCart() {
    if (!product) return
    addItem({ product_id: product.id, name: product.name, price: product.price, image: product.image, stock: product.stock }, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  function handleBuyNow() {
    if (!product) return
    addItem({ product_id: product.id, name: product.name, price: product.price, image: product.image, stock: product.stock }, qty)
    navigate('/cart')
  }

  return (
    <div style={{ background: '#F5F5F5', minHeight: '100vh' }}>
      {/* Breadcrumb */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '12px 16px', fontSize: 13, color: '#888' }}>
        <span onClick={() => navigate('/')} style={{ cursor: 'pointer', color: '#EE4D2D' }}>Trang chủ</span>
        {' › '}
        <span onClick={() => navigate(`/?category=${product.category}`)} style={{ cursor: 'pointer', color: '#EE4D2D', textTransform: 'capitalize' }}>{product.category}</span>
        {' › '}
        <span style={{ color: '#555' }}>{product.name}</span>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px 24px' }}>
        <div style={{ background: '#fff', borderRadius: 2, padding: 24, display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          {/* Image */}
          <div style={{ flex: '0 0 380px', maxWidth: 380 }}>
            <div style={{ background: '#f5f5f5', borderRadius: 2, overflow: 'hidden', paddingBottom: '100%', position: 'relative' }}>
              {imageUrl ? (
                <img src={imageUrl} alt={product.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, color: '#ccc' }}>📦</div>
              )}
              <span style={{ position: 'absolute', top: 10, left: 10, background: '#EE4D2D', color: '#fff', fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 1 }}>MALL</span>
            </div>
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 280 }}>
            <h1 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600, color: '#212121', lineHeight: 1.4, fontFamily: 'Instrument Sans, sans-serif' }}>
              {product.name}
            </h1>

            {/* Grade */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ background: grade?.color, color: '#073B4C', fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 2 }}>
                Loại {product.grade} — {grade?.label}
              </span>
              <span style={{ fontSize: 12, color: '#888' }}>{grade?.desc}</span>
            </div>

            {/* Price */}
            <div style={{ background: '#fafafa', padding: '14px 16px', borderRadius: 2, marginBottom: 16 }}>
              <span data-testid="product-price" style={{ fontSize: 28, fontWeight: 700, color: '#EE4D2D', fontFamily: 'JetBrains Mono, monospace' }}>
                {formatVND(product.price)}
              </span>
            </div>

            {/* Battery */}
            {product.battery !== null && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: '#555', width: 100 }}>Pin:</span>
                  <div style={{ flex: 1 }}><BatteryBar value={product.battery} /></div>
                </div>
              </div>
            )}

            {/* Stock */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: 13 }}>
              <span style={{ color: '#555', width: 100 }}>Còn lại:</span>
              <span style={{ color: soldOut ? '#EE4D2D' : '#333', fontWeight: 600 }}>
                {soldOut ? 'Hết hàng' : `${product.stock} sản phẩm`}
              </span>
            </div>

            {/* Description */}
            {product.description && (
              <div style={{ marginBottom: 20, fontSize: 14, color: '#444', lineHeight: 1.6, borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
                {product.description}
              </div>
            )}

            {/* Qty + buttons */}
            {!soldOut && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <span style={{ fontSize: 13, color: '#555', width: 100 }}>Số lượng:</span>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: 2 }}>
                    <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: 32, height: 32, border: 'none', background: 'none', cursor: 'pointer', fontSize: 16, color: '#555' }}>−</button>
                    <input data-testid="qty-input" type="number" min={1} max={product.stock} value={qty} onChange={e => setQty(Math.min(Math.max(1, Number(e.target.value)), product.stock))}
                      style={{ width: 44, textAlign: 'center', border: 'none', fontSize: 14, outline: 'none' }} />
                    <button onClick={() => setQty(q => Math.min(q + 1, product.stock))} style={{ width: 32, height: 32, border: 'none', background: 'none', cursor: 'pointer', fontSize: 16, color: '#555' }}>+</button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                  <button data-testid="add-to-cart-btn" onClick={handleAddToCart} style={{
                    flex: 1, padding: '12px 0',
                    background: added ? '#06D6A0' : '#fff5f3',
                    color: added ? '#073B4C' : '#EE4D2D',
                    border: `1px solid ${added ? '#06D6A0' : '#EE4D2D'}`,
                    borderRadius: 2, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}>
                    {added ? '✓ Đã thêm!' : '🛒 Thêm vào giỏ'}
                  </button>
                  <button onClick={handleBuyNow} style={{
                    flex: 1, padding: '12px 0',
                    background: '#EE4D2D', color: '#fff',
                    border: 'none', borderRadius: 2, fontSize: 14, fontWeight: 700, cursor: 'pointer',
                  }}>
                    Mua ngay
                  </button>
                </div>
              </>
            )}

            {soldOut && (
              <div style={{ padding: 16, background: '#fafafa', borderRadius: 2, textAlign: 'center', color: '#888', fontSize: 14 }}>
                Sản phẩm này đã hết hàng
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
