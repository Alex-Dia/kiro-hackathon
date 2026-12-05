import { useEffect, useState } from 'react'
import { fetchOrders } from '../api'; import type { Order } from '../api'
import { formatVND } from '../utils'
import { Link } from 'react-router-dom'

const STATUS_COLORS: Record<string, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
}
const STATUS_TEXT: Record<string, string> = {
  New: '#fff',
  Shipping: '#073B4C',
  Completed: '#073B4C',
  Cancelled: '#fff',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<Set<number>>(new Set())

  function reload() {
    setLoading(true)
    fetchOrders().then(setOrders).finally(() => setLoading(false))
  }

  useEffect(() => { reload() }, [])

  function toggleExpand(id: number) {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const totalRevenue = orders
    .filter(o => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0)

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      {/* Nav */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <Link to="/admin/products" style={navLink}>📦 Products</Link>
        <span style={{ ...navLink, background: '#073B4C', color: '#CDD8DB', cursor: 'default' }}>🛒 Orders</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: 'Instrument Sans, sans-serif', color: '#073B4C', margin: 0 }}>
            Orders
            <span style={{ fontSize: 14, fontWeight: 400, color: '#666', marginLeft: 12 }}>
              {orders.length} total
            </span>
          </h2>
          {orders.length > 0 && (
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#555' }}>
              Revenue (non-cancelled):{' '}
              <strong style={{ fontFamily: 'JetBrains Mono, monospace', color: '#073B4C' }}>
                {formatVND(totalRevenue)}
              </strong>
            </p>
          )}
        </div>
        <button onClick={reload} style={{ background: '#f0f4f5', border: 'none', borderRadius: 6, padding: '8px 14px', cursor: 'pointer', fontSize: 13 }}>
          ↻ Refresh
        </button>
      </div>

      {loading && <p style={{ color: '#888' }}>Loading...</p>}

      {!loading && orders.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 0', color: '#888' }}>
          <p style={{ fontSize: 32, margin: '0 0 12px' }}>📭</p>
          <p>No orders yet. Orders placed by customers appear here.</p>
        </div>
      )}

      {orders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {orders.map(o => (
            <div key={o.id} style={{ background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
              {/* Row */}
              <div
                onClick={() => toggleExpand(o.id)}
                style={{ display: 'grid', gridTemplateColumns: '160px 1fr 140px 100px 90px 32px', alignItems: 'center', padding: '14px 16px', cursor: 'pointer', gap: 8 }}
              >
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, fontSize: 13, color: '#073B4C' }}>
                  {o.order_code}
                </span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{o.customer_name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>{o.customer_phone} · {o.customer_email}</div>
                </div>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 14 }}>{formatVND(o.total)}</span>
                <span style={{
                  background: STATUS_COLORS[o.status] || '#ccc',
                  color: STATUS_TEXT[o.status] || '#000',
                  borderRadius: 4, padding: '3px 8px', fontSize: 12, fontWeight: 600,
                  display: 'inline-block',
                }}>{o.status}</span>
                <span style={{ fontSize: 12, color: '#888' }}>
                  {new Date(o.created_at).toLocaleDateString('vi-VN')}
                </span>
                <span style={{ color: '#888', fontSize: 16 }}>{expanded.has(o.id) ? '▲' : '▼'}</span>
              </div>

              {/* Expanded detail */}
              {expanded.has(o.id) && (
                <div style={{ borderTop: '1px solid #f0f4f5', padding: '12px 16px', background: '#fafcfc' }}>
                  <div style={{ marginBottom: 10, fontSize: 13, color: '#555' }}>
                    <strong>Address:</strong> {o.customer_address}
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead>
                      <tr style={{ color: '#073B4C' }}>
                        <th style={{ textAlign: 'left', padding: '4px 8px', fontWeight: 600 }}>Product</th>
                        <th style={{ textAlign: 'right', padding: '4px 8px', fontWeight: 600 }}>Unit price</th>
                        <th style={{ textAlign: 'center', padding: '4px 8px', fontWeight: 600 }}>Qty</th>
                        <th style={{ textAlign: 'right', padding: '4px 8px', fontWeight: 600 }}>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {o.lines.map(l => (
                        <tr key={l.id} style={{ borderTop: '1px solid #f0f4f5' }}>
                          <td style={{ padding: '6px 8px' }}>{l.product_name}</td>
                          <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace' }}>
                            {formatVND(l.unit_price)}
                          </td>
                          <td style={{ padding: '6px 8px', textAlign: 'center' }}>×{l.quantity}</td>
                          <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>
                            {formatVND(l.unit_price * l.quantity)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr style={{ borderTop: '2px solid #e0e0e0' }}>
                        <td colSpan={3} style={{ padding: '6px 8px', textAlign: 'right', color: '#555' }}>Shipping</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace' }}>
                          {o.shipping_fee === 0 ? 'Free' : formatVND(o.shipping_fee)}
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={3} style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 700 }}>Total</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: '#073B4C' }}>
                          {formatVND(o.total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

const navLink: React.CSSProperties = {
  display: 'inline-block',
  padding: '7px 16px',
  borderRadius: 6,
  background: '#f0f4f5',
  color: '#073B4C',
  textDecoration: 'none',
  fontSize: 14,
  fontWeight: 600,
}
