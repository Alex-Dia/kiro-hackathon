import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Order } from '../types';
import { formatVND } from '../utils';
import './ConfirmationPage.css';

export default function ConfirmationPage() {
  const { code } = useParams<{ code: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${code}`)
      .then(r => r.json())
      .then((data: Order) => {
        setOrder(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [code]);

  if (loading) return <div className="container"><p>Đang tải...</p></div>;
  if (!order) return <div className="container"><p>Không tìm thấy đơn hàng.</p></div>;

  return (
    <div className="container confirmation-page">
      <div className="card confirmation-card">
        <div className="confirmation-icon">✓</div>
        <h1>Đặt hàng thành công!</h1>
        <p className="confirmation-sub">Cảm ơn bạn đã mua hàng. Chúng tôi sẽ liên hệ sớm.</p>

        <div className="order-code-box">
          <span className="order-code-label">Mã đơn hàng</span>
          <span className="order-code mono">{order.code}</span>
        </div>

        <div className="confirmation-details">
          <div className="confirm-row">
            <span>Khách hàng</span>
            <span>{order.customer_name}</span>
          </div>
          <div className="confirm-row">
            <span>Điện thoại</span>
            <span className="mono">{order.customer_phone}</span>
          </div>
          <div className="confirm-row">
            <span>Email</span>
            <span>{order.customer_email}</span>
          </div>
          <div className="confirm-row">
            <span>Địa chỉ</span>
            <span>{order.customer_address}</span>
          </div>
        </div>

        <div className="confirm-items">
          {order.lines.map((line, i) => (
            <div className="order-line" key={i}>
              <span>{line.product_name} × {line.quantity}</span>
              <span className="mono">{formatVND(line.unit_price * line.quantity)}</span>
            </div>
          ))}
          <div className="confirm-divider" />
          <div className="order-line">
            <span>Vận chuyển</span>
            <span className="mono">{order.shipping_fee === 0 ? 'Miễn phí' : formatVND(order.shipping_fee)}</span>
          </div>
          <div className="order-line total-row">
            <strong>Tổng cộng</strong>
            <strong className="mono">{formatVND(order.total)}</strong>
          </div>
        </div>

        <Link to="/" className="btn btn-primary continue-btn">
          Tiếp tục mua hàng
        </Link>
      </div>
    </div>
  );
}
