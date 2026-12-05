import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Order } from '../api';
import { formatMoney } from '../format';

const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled'];

const STATUS_COLORS: Record<string, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
};

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanding, setExpanding] = useState<number | null>(null);

  function load() {
    api.getOrders().then(setOrders).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function changeStatus(id: number, status: string) {
    try {
      await api.updateOrderStatus(id, status);
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Update failed');
    }
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ marginBottom: '4px' }}>Orders</h1>
        <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem' }}>
          <Link to="/admin/products" style={{ color: '#5a7a85' }}>Products</Link>
          <Link to="/admin/orders" style={{ color: '#06D6A0', fontWeight: 600 }}>Orders</Link>
          <Link to="/admin/stats" style={{ color: '#5a7a85' }}>Overview</Link>
        </div>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#5a7a85', padding: '48px' }}>Loading...</p>
      ) : orders.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '48px', textAlign: 'center', color: '#5a7a85' }}>
          No orders yet.
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0f4f5' }}>
                {['Order', 'Customer', 'Total', 'Status', 'Date', ''].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 600, color: '#5a7a85', letterSpacing: '0.03em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order, i) => (
                <>
                  <tr key={order.id} style={{ borderTop: i > 0 ? '1px solid #f0f4f5' : 'none', cursor: 'pointer' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, fontSize: '0.9rem' }}>
                        {order.code}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 500 }}>{order.customer_name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#5a7a85' }}>{order.customer_phone}</div>
                    </td>
                    <td style={{ padding: '12px 16px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9rem' }}>
                      {formatMoney(order.total)}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <select
                        value={order.status}
                        onChange={e => changeStatus(order.id, e.target.value)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          background: STATUS_COLORS[order.status] + '22',
                          color: STATUS_COLORS[order.status],
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                        }}
                        onClick={e => e.stopPropagation()}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.85rem', color: '#5a7a85' }}>
                      {order.created_at ? new Date(order.created_at).toLocaleDateString('vi-VN') : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => setExpanding(expanding === order.id ? null : order.id)}
                        style={{ background: 'none', border: '1.5px solid #e0e8ea', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        {expanding === order.id ? 'Hide' : 'Details'}
                      </button>
                    </td>
                  </tr>
                  {expanding === order.id && (
                    <tr key={`${order.id}-details`}>
                      <td colSpan={6} style={{ padding: '0 16px 16px', background: '#f8fafb' }}>
                        <div style={{ padding: '16px', background: '#fff', borderRadius: '8px', marginTop: '8px' }}>
                          <div style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: '10px' }}>
                            {order.customer_email} · {order.customer_address}
                          </div>
                          {order.lines.map(line => (
                            <div key={line.product_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', padding: '4px 0', borderBottom: '1px solid #f0f4f5' }}>
                              <span>{line.product_name} × {line.quantity}</span>
                              <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{formatMoney(line.unit_price * line.quantity)}</span>
                            </div>
                          ))}
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#5a7a85', marginTop: '8px' }}>
                            <span>Shipping</span>
                            <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{order.shipping_fee === 0 ? 'Free' : formatMoney(order.shipping_fee)}</span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
