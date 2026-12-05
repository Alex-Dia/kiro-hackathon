import { Link } from 'react-router-dom';
import { useCartContext } from '../hooks/CartContext';
import { formatVND, imageUrl } from '../utils';
import './CartPage.css';

export default function CartPage() {
  const { items, subtotal, shippingFee, total, updateQuantity, removeFromCart } = useCartContext();

  if (items.length === 0) {
    return (
      <div className="container cart-page">
        <h1>Giỏ hàng</h1>
        <div className="card empty-cart">
          <p>Giỏ hàng trống.</p>
          <Link to="/" className="btn btn-primary">Tiếp tục mua hàng</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h1>Giỏ hàng</h1>
      <div className="cart-layout">
        <div className="cart-items card">
          {items.map(item => (
            <div className="cart-row" key={item.product.id}>
              <img
                className="cart-thumb"
                src={imageUrl(item.product.image)}
                alt={item.product.name}
              />
              <div className="cart-info">
                <Link to={`/products/${item.product.id}`} className="cart-name">
                  {item.product.name}
                </Link>
                <p className="cart-unit-price mono">{formatVND(item.product.price)}</p>
              </div>
              <div className="qty-picker">
                <button
                  className="btn btn-ghost qty-btn"
                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                >−</button>
                <span className="qty-value mono">{item.quantity}</span>
                <button
                  className="btn btn-ghost qty-btn"
                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  disabled={item.quantity >= item.product.stock}
                >+</button>
              </div>
              <p className="cart-line-total mono">{formatVND(item.product.price * item.quantity)}</p>
              <button
                className="btn btn-ghost remove-btn"
                onClick={() => removeFromCart(item.product.id)}
                aria-label="Xóa"
              >✕</button>
            </div>
          ))}
        </div>

        <div className="cart-summary card">
          <h2>Tổng đơn hàng</h2>
          <div className="summary-row">
            <span>Tạm tính</span>
            <span className="mono">{formatVND(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Vận chuyển</span>
            <span className="mono">{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</span>
          </div>
          {shippingFee > 0 && (
            <p className="shipping-hint">Mua thêm {formatVND(500000 - subtotal)} để miễn phí vận chuyển</p>
          )}
          <div className="summary-total">
            <span>Tổng cộng</span>
            <span className="mono">{formatVND(total)}</span>
          </div>
          <Link to="/checkout" className="btn btn-primary checkout-btn">
            Đặt hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
