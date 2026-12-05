import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Product, Order } from '../../types';
import { formatVND } from '../../utils';
import './AdminOverviewPage.css';

interface Stats {
  revenue: number;
  order_count: number;
  low_stock: Product[];
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/orders').then(r => r.json()) as Promise<Order[]>,
      fetch('/api/products').then(r => r.json()) as Promise<Product[]>,
    ]).then(([orders, products]) => {
      const activeOrders = orders.filter(o => o.status !== 'Cancelled');
      const revenue = activeOrders.reduce((s, o) => s + o.total, 0);
      const low_stock = products.filter(p => p.stock <= 3);
      setStats({ revenue, order_count: orders.length, low_stock });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="container admin-page">
      <div className="admin-header">
        <h1>Admin</h1>
        <div className="admin-nav">
          <Link to="/admin/products" className="btn btn-ghost">Sản phẩm</Link>
          <Link to="/admin/orders" className="btn btn-ghost">Đơn hàng</Link>
        </div>
      </div>

      {loading ? (
        <p>Đang tải...</p>
      ) : stats ? (
        <div className="overview-grid">
          <div className="card stat-card">
            <div className="stat-label">Doanh thu</div>
            <div className="stat-value mono">{formatVND(stats.revenue)}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Số đơn hàng</div>
            <div className="stat-value mono">{stats.order_count}</div>
          </div>
          <div className="card stat-card low-stock-card">
            <div className="stat-label">Sắp hết hàng (≤ 3)</div>
            <div className="stat-value mono">{stats.low_stock.length}</div>
            {stats.low_stock.length > 0 && (
              <ul className="low-stock-list">
                {stats.low_stock.map(p => (
                  <li key={p.id}>
                    {p.name} — <span className="mono">{p.stock}</span> còn lại
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
