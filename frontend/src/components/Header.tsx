import { Link } from 'react-router-dom';
import { useCartContext } from '../hooks/CartContext';
import './Header.css';

export default function Header() {
  const { totalUnits } = useCartContext();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="header-logo">
          Take Ownership
        </Link>
        <nav className="header-nav">
          <Link to="/">Cửa hàng</Link>
          <Link to="/cart" className="cart-link">
            <span className="cart-icon">🛒</span>
            <span className="cart-label">Giỏ hàng</span>
            {totalUnits > 0 && (
              <span className="cart-badge" data-testid="cart-count">{totalUnits}</span>
            )}
          </Link>
          <Link to="/admin" className="admin-link">Admin</Link>
        </nav>
      </div>
    </header>
  );
}
