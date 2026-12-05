import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { useState } from 'react'

export default function Header() {
  const { totalCount } = useCart()
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    navigate(`/?search=${encodeURIComponent(search)}`)
  }

  return (
    <header style={{ background: '#EE4D2D', padding: '0 24px' }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, maxWidth: 1200, margin: '0 auto', height: 64 }}>
        {/* Logo */}
        <Link to="/" style={{ color: '#fff', fontWeight: 800, fontSize: 22, textDecoration: 'none', fontFamily: 'Instrument Sans, sans-serif', flexShrink: 0, letterSpacing: -0.5 }}>
          Take<span style={{ color: '#FFC145' }}>Ownership</span>
        </Link>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={{ flex: 1, display: 'flex', maxWidth: 640 }}>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Tìm kiếm laptop, điện thoại, máy tính bảng..."
            style={{
              flex: 1,
              padding: '10px 14px',
              border: 'none',
              borderRadius: '2px 0 0 2px',
              fontSize: 14,
              outline: 'none',
            }}
          />
          <button type="submit" style={{
            background: '#F05C2F',
            border: 'none',
            borderRadius: '0 2px 2px 0',
            padding: '0 20px',
            cursor: 'pointer',
            color: '#fff',
            fontSize: 18,
          }}>🔍</button>
        </form>

        {/* Right nav */}
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexShrink: 0 }}>
          <Link to="/cart" data-testid="cart-link" style={{ color: '#fff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
            <span style={{ fontSize: 22, position: 'relative' }}>
              🛒
              {totalCount > 0 && (
                <span data-testid="cart-count" style={{
                  position: 'absolute', top: -6, right: -8,
                  background: '#FFC145', color: '#073B4C',
                  borderRadius: '50%', width: 18, height: 18,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700,
                }}>{totalCount}</span>
              )}
            </span>
            <span>Giỏ hàng</span>
          </Link>
          <Link to="/admin/products" style={{ color: '#fff', textDecoration: 'none', fontSize: 13, opacity: 0.85 }}>Quản lý</Link>
        </div>
      </div>

      {/* Category nav bar */}
      <div style={{ background: 'rgba(0,0,0,0.12)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', gap: 0 }}>
          {['Tất cả', 'Laptop', 'Điện thoại', 'Máy tính bảng', 'Phụ kiện'].map(cat => (
            <Link key={cat} to={cat === 'Tất cả' ? '/' : `/?category=${cat}`}
              style={{ color: '#fff', textDecoration: 'none', padding: '8px 16px', fontSize: 13, opacity: 0.9, whiteSpace: 'nowrap' }}>
              {cat}
            </Link>
          ))}
        </div>
      </div>
    </header>
  )
}
