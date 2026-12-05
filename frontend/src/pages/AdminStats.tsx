import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Product } from '../api';
import { formatMoney } from '../format';
import { GradeBadge } from '../components/GradeBadge';

interface Stats {
  revenue: number;
  order_count: number;
  low_stock: Product[];
}

export function AdminStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats().then(setStats).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ marginBottom: '4px' }}>Overview</h1>
        <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem' }}>
          <Link to="/admin/products" style={{ color: '#5a7a85' }}>Products</Link>
          <Link to="/admin/orders" style={{ color: '#5a7a85' }}>Orders</Link>
          <Link to="/admin/stats" style={{ color: '#06D6A0', fontWeight: 600 }}>Overview</Link>
        </div>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#5a7a85', padding: '48px' }}>Loading...</p>
      ) : stats ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
            <StatCard label="Revenue" value={formatMoney(stats.revenue)} color="#06D6A0" />
            <StatCard label="Orders" value={String(stats.order_count)} color="#FFC145" />
            <StatCard label="Low stock items" value={String(stats.low_stock.length)} color="#EF476F" />
          </div>

          {stats.low_stock.length > 0 && (
            <div>
              <h2 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Low stock (≤ 3)</h2>
              <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f0f4f5' }}>
                      {['Name', 'Grade', 'Price', 'Stock'].map(h => (
                        <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 600, color: '#5a7a85' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.low_stock.map((p, i) => (
                      <tr key={p.id} style={{ borderTop: i > 0 ? '1px solid #f0f4f5' : 'none' }}>
                        <td style={{ padding: '10px 16px', fontWeight: 500 }}>{p.name}</td>
                        <td style={{ padding: '10px 16px' }}><GradeBadge grade={p.grade} showLabel={false} /></td>
                        <td style={{ padding: '10px 16px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>{formatMoney(p.price)}</td>
                        <td style={{ padding: '10px 16px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem', color: p.stock === 0 ? '#EF476F' : '#FFC145', fontWeight: 700 }}>
                          {p.stock === 0 ? 'Sold out' : p.stock}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        <p style={{ color: '#EF476F' }}>Failed to load stats.</p>
      )}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)' }}>
      <div style={{ fontSize: '0.8rem', color: '#5a7a85', fontWeight: 500, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.5rem', fontWeight: 700, color }}>{value}</div>
    </div>
  );
}
