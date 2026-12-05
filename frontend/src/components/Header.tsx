import { Link, useNavigate } from 'react-router-dom';
import { cartCount, getCart } from '../cart';
import { useEffect, useState } from 'react';

export function Header() {
  const [count, setCount] = useState(cartCount(getCart()));
  const navigate = useNavigate();

  useEffect(() => {
    const update = () => setCount(cartCount(getCart()));
    window.addEventListener('cart-updated', update);
    return () => window.removeEventListener('cart-updated', update);
  }, []);

  return (
    <header style={{
      background: '#ffffff',
      borderBottom: '1px solid #e0e8ea',
      padding: '0 24px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 2px 8px rgba(7,59,76,0.06)',
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
        <span style={{ fontSize: '1.4rem', fontWeight: 700, color: '#073B4C' }}>Take</span>
        <span style={{ fontSize: '1.4rem', fontWeight: 700, color: '#06D6A0' }}>Ownership</span>
      </Link>

      <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <Link to="/" style={{ color: '#073B4C', fontWeight: 500, fontSize: '0.9rem' }}>Shop</Link>
        <Link to="/admin/products" style={{ color: '#073B4C', fontWeight: 500, fontSize: '0.9rem' }}>Admin</Link>
        <button
          onClick={() => navigate('/cart')}
          style={{
            background: '#073B4C',
            color: '#fff',
            border: 'none',
            borderRadius: '20px',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 600,
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          Cart
          {count > 0 && (
            <span style={{
              background: '#06D6A0',
              color: '#073B4C',
              borderRadius: '10px',
              padding: '1px 7px',
              fontSize: '0.8rem',
              fontFamily: 'JetBrains Mono, monospace',
              fontWeight: 700,
            }}>
              {count}
            </span>
          )}
        </button>
      </nav>
    </header>
  );
}
