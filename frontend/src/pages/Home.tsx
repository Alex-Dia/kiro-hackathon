<<<<<<< HEAD
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Product } from '../api';
import { GradeBadge } from '../components/GradeBadge';
import { BatteryBar } from '../components/BatteryBar';
import { formatMoney, CATEGORY_LABELS } from '../format';

const GRADES = ['A', 'B', 'C', 'Parts'];
const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien'];

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

  const filtered = products
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))
    .filter(p => !category || p.category === category)
    .filter(p => !grade || p.grade === grade)
    .sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      if (sort === 'battery_desc') return (b.battery ?? 0) - (a.battery ?? 0);
      return 0;
    });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Refurbished Devices</h1>
        <p style={{ color: '#5a7a85', fontFamily: 'Instrument Serif, serif', fontStyle: 'italic' }}>
          Every device checked, graded, and priced honestly.
        </p>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px',
        background: '#fff', padding: '16px', borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(7,59,76,0.06)',
      }}>
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)} style={inputStyle}>
          <option value="">All grades</option>
          {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={inputStyle}>
          <option value="">Sort: Default</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="battery_desc">Battery: Best first</option>
        </select>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#5a7a85', padding: '48px' }}>Loading...</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '20px',
        }}>
          {filtered.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
          {filtered.length === 0 && (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#5a7a85', padding: '48px' }}>
              No products found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0;

  return (
    <Link to={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
      <div style={{
        background: '#fff',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(7,59,76,0.08)',
        transition: 'transform 0.15s, box-shadow 0.15s',
        cursor: 'pointer',
        opacity: soldOut ? 0.75 : 1,
      }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(7,59,76,0.14)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.transform = '';
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(7,59,76,0.08)';
        }}
      >
        <div style={{ position: 'relative', aspectRatio: '4/3', background: '#f0f4f5' }}>
          {product.image ? (
            <img
              src={api.imageUrl(product.image)}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cdd8db', fontSize: '2rem' }}>📦</div>
          )}
          {soldOut && (
            <div style={{
              position: 'absolute', inset: 0, background: 'rgba(7,59,76,0.5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem', letterSpacing: '0.05em' }}>Sold out</span>
            </div>
          )}
        </div>
        <div style={{ padding: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#073B4C', flex: 1, marginRight: '8px' }}>
              {product.name}
            </h3>
            <GradeBadge grade={product.grade} showLabel={false} />
          </div>
          {product.battery !== null && (
            <div style={{ marginBottom: '8px' }}>
              <BatteryBar value={product.battery} />
            </div>
          )}
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 600,
            fontSize: '1rem',
            color: '#073B4C',
          }}>
            {formatMoney(product.price)}
          </div>
        </div>
      </div>
    </Link>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  border: '1.5px solid #e0e8ea',
  borderRadius: '8px',
  fontSize: '0.9rem',
  color: '#073B4C',
  background: '#f8fafb',
  outline: 'none',
  minWidth: '160px',
};
=======
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchProducts } from '../api'; import type { Product } from '../api'
import { formatVND, GRADES } from '../utils'
import { useCart } from '../CartContext'

const GRADE_BADGE: Record<string, { bg: string; label: string }> = {
  A: { bg: '#06D6A0', label: 'Như mới' },
  B: { bg: '#FFC145', label: 'Mòn nhẹ' },
  C: { bg: '#F78C6B', label: 'Mòn rõ' },
  Parts: { bg: '#EF476F', label: 'Linh kiện' },
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [grade, setGrade] = useState('')
  const [loading, setLoading] = useState(true)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const { addItem } = useCart()
  const [searchParams] = useSearchParams()

  const search = searchParams.get('search') || ''
  const categoryParam = searchParams.get('category') || ''

  useEffect(() => {
    fetchProducts().then(setProducts).finally(() => setLoading(false))
  }, [])

  const filtered = products.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = !categoryParam || p.category.toLowerCase() === categoryParam.toLowerCase()
    const matchGrade = !grade || p.grade === grade
    return matchSearch && matchCat && matchGrade
  })

  function getImageUrl(image: string | null) {
    if (!image) return null
    return `/api/images/${image.replace(/^images\//, '').replace(/^images\\/, '')}`
  }

  return (
    <div style={{ background: '#F5F5F5', minHeight: '100vh' }}>
      {/* Banner */}
      <div style={{ background: 'linear-gradient(135deg, #EE4D2D 0%, #F05C2F 50%, #FFC145 100%)', padding: '20px 0', marginBottom: 0 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px', color: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ background: '#fff', color: '#EE4D2D', fontWeight: 800, fontSize: 11, padding: '3px 8px', borderRadius: 2 }}>MALL</span>
            <span style={{ fontWeight: 700, fontSize: 18, fontFamily: 'Instrument Sans, sans-serif' }}>
              Thiết bị tân trang chính hãng — đã kiểm tra kỹ
            </span>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px' }}>
        {/* Filter bar */}
        <div style={{ background: '#fff', padding: '12px 16px', marginBottom: 12, borderRadius: 2, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: '#555', marginRight: 4 }}>Tình trạng:</span>
          {['', ...GRADES].map(g => (
            <button key={g} onClick={() => setGrade(g)} style={{
              padding: '5px 14px', borderRadius: 2, border: `1px solid ${grade === g ? '#EE4D2D' : '#ddd'}`,
              background: grade === g ? '#fff5f3' : '#fff',
              color: grade === g ? '#EE4D2D' : '#333',
              fontSize: 13, cursor: 'pointer', fontWeight: grade === g ? 600 : 400,
            }}>
              {g === '' ? 'Tất cả' : g === 'A' ? 'A — Như mới' : g === 'B' ? 'B — Mòn nhẹ' : g === 'C' ? 'C — Mòn rõ' : 'Linh kiện'}
            </button>
          ))}
          {(search || categoryParam || grade) && (
            <span style={{ fontSize: 13, color: '#888', marginLeft: 'auto' }}>
              {filtered.length} kết quả
              {search && <> cho "<strong>{search}</strong>"</>}
            </span>
          )}
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: 40, color: '#888' }}>Đang tải...</div>
        )}

        {/* Product grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
          gap: 8,
        }}>
          {filtered.map(p => {
            const imageUrl = getImageUrl(p.image)
            const badge = GRADE_BADGE[p.grade]
            const isHovered = hoverId === p.id
            return (
              <div
                key={p.id}
                data-testid={`product-card-${p.id}`}
                onMouseEnter={() => setHoverId(p.id)}
                onMouseLeave={() => setHoverId(null)}
                style={{
                  background: '#fff',
                  borderRadius: 2,
                  overflow: 'hidden',
                  boxShadow: isHovered ? '0 4px 16px rgba(0,0,0,0.14)' : '0 1px 4px rgba(0,0,0,0.06)',
                  transition: 'box-shadow 0.15s, transform 0.15s',
                  transform: isHovered ? 'translateY(-2px)' : 'none',
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                <Link to={`/products/${p.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                  {/* Image */}
                  <div style={{ position: 'relative', paddingBottom: '100%', background: '#f5f5f5' }}>
                    {imageUrl ? (
                      <img
                        data-testid={`product-image-${p.id}`}
                        src={imageUrl}
                        alt={p.name}
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, color: '#ccc' }}>📦</div>
                    )}
                    {/* Mall badge */}
                    <span style={{ position: 'absolute', top: 6, left: 6, background: '#EE4D2D', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 5px', borderRadius: 1 }}>MALL</span>
                    {/* Grade badge */}
                    <span style={{ position: 'absolute', top: 6, right: 6, background: badge?.bg, color: '#073B4C', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 1 }}>
                      {p.grade}
                    </span>
                    {/* Sold out overlay */}
                    {p.stock === 0 && (
                      <div data-testid={`product-soldout-${p.id}`} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: '#fff', fontWeight: 700, fontSize: 14, background: 'rgba(0,0,0,0.6)', padding: '6px 14px', borderRadius: 2 }}>Hết hàng</span>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ padding: '10px 10px 6px' }}>
                    <p data-testid={`product-name-${p.id}`} style={{ margin: '0 0 4px', fontSize: 13, lineHeight: 1.4, color: '#333', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {p.name}
                    </p>
                    {p.battery !== null && (
                      <p data-testid={`product-battery-${p.id}`} style={{ margin: '0 0 4px', fontSize: 11, color: '#888' }}>
                        Pin: {p.battery}%
                      </p>
                    )}
                    <p data-testid={`product-price-${p.id}`} style={{ margin: 0, color: '#EE4D2D', fontWeight: 700, fontSize: 15, fontFamily: 'JetBrains Mono, monospace' }}>
                      {formatVND(p.price)}
                    </p>
                  </div>
                </Link>

                {/* Add to cart — show on hover */}
                {p.stock > 0 && (
                  <div style={{ padding: '0 10px 10px', opacity: isHovered ? 1 : 0, transform: isHovered ? 'translateY(0)' : 'translateY(4px)', transition: 'opacity 0.15s, transform 0.15s' }}>
                    <button
                      onClick={e => {
                        e.preventDefault()
                        addItem({ product_id: p.id, name: p.name, price: p.price, image: p.image, stock: p.stock })
                      }}
                      style={{
                        width: '100%', padding: '7px 0', background: '#EE4D2D', color: '#fff',
                        border: 'none', borderRadius: 2, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      + Thêm vào giỏ
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: '#888' }}>
            <p style={{ fontSize: 32 }}>🔍</p>
            <p>Không tìm thấy sản phẩm phù hợp.</p>
          </div>
        )}
      </div>
    </div>
  )
}
>>>>>>> xuanan
