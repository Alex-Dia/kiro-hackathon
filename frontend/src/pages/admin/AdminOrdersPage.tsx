import { useState, useEffect } from 'react';
import type { Order, OrderStatus } from '../../types';
import { formatVND } from '../../utils';
import './AdminOrdersPage.css';

const STATUSES: OrderStatus[] = ['New', 'Shipping', 'Completed', 'Cancelled'];

const STATUS_LABELS: Record<OrderStatus, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã hủy',
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#999',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  function fetchOrders() {
    fetch('/api/orders')
      .then(r => r.json())
      .then((data: Order[]) => { setOrders(data); setLoading(false); })
      .catch(() => setLoading(false));
  }

  useEffect(() => { fetchOrders(); }, []);

  async function changeStatus(id: string, status: OrderStatus) {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchOrders();
  }

  return (
    <div className="container admin-page">
      <div className="admin-header">
        <h1>Đơn hàng</h1>
      </div>

      {loading ? <p>Đang tải...</p> : orders.length === 0 ? (
        <p className="empty-msg">Chưa có đơn hàng nào.</p>
      ) : (
        <div className="card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Tổng</th>
                <th>Trạng thái</th>
                <th>Ngày đặt</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <>
                  <tr key={order.id} className={expanded === order.id ? 'expanded-row' : ''}>
                    <td className="mono order-code-cell">{order.code}</td>
                    <td>
                      <div>{order.customer_name}</div>
                      <div className="customer-phone mono">{order.customer_phone}</div>
                    </td>
                    <td className="mono">{formatVND(order.total)}</td>
                    <td>
                      <select
                        className="status-select"
                        value={order.status}
                        style={{ color: STATUS_COLORS[order.status] }}
                        onChange={e => changeStatus(order.id, e.target.value as OrderStatus)}
                      >
                        {STATUSES.map(s => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="mono date-cell">{new Date(order.created_at).toLocaleDateString('vi-VN')}</td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setExpanded(e => e === order.id ? null : order.id)}
                      >
                        {expanded === order.id ? 'Thu gọn' : 'Chi tiết'}
                      </button>
                    </td>
                  </tr>
                  {expanded === order.id && (
                    <tr key={`${order.id}-detail`} className="detail-row">
                      <td colSpan={6}>
                        <div className="order-detail">
                          <div className="order-detail-info">
                            <div><strong>Email:</strong> {order.customer_email}</div>
                            <div><strong>Địa chỉ:</strong> {order.customer_address}</div>
                          </div>
                          <table className="lines-table">
                            <tbody>
                              {order.lines.map((line, i) => (
                                <tr key={i}>
                                  <td>{line.product_name}</td>
                                  <td className="mono">× {line.quantity}</td>
                                  <td className="mono">{formatVND(line.unit_price)}</td>
                                  <td className="mono">{formatVND(line.unit_price * line.quantity)}</td>
                                </tr>
                              ))}
                              <tr>
                                <td colSpan={3}>Vận chuyển</td>
                                <td className="mono">{order.shipping_fee === 0 ? 'Miễn phí' : formatVND(order.shipping_fee)}</td>
                              </tr>
                              <tr className="lines-total">
                                <td colSpan={3}><strong>Tổng</strong></td>
                                <td className="mono"><strong>{formatVND(order.total)}</strong></td>
                              </tr>
                            </tbody>
                          </table>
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
