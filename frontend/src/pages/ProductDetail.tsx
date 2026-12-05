import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, Product } from '../api';
import { GradeBadge } from '../components/GradeBadge';
import { BatteryBar } from '../components/BatteryBar';
import { formatMoney, GRADE_LABELS, CATEGORY_LABELS } from '../format';
import { addToCart } from '../cart';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.getProduct(id).then(setProduct).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ padding: '48px', textAlign: 'center', color: '#5a7a85' }}>Loading...</div>;
  if (!product) return <div style={{ padding: '48px', textAlign: 'center', color: '#EF476F' }}>Product not found.</div>;

  const soldOut = product.stock === 0;

  function handleAddToCart() {
    if (!product || soldOut) return;
    addToCart({
      product_id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
    }, quantity);
    window.dispatchEvent(new Event('cart-updated'));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
      <button
        onClick={() => navigate(-1)}
        style={{ background: 'none', border: 'none', color: '#06D6A0', fontWeight: 600, marginBottom: '20px', cursor: 'pointer', fontSize: '0.9rem' }}
      >
        ← Back
      </button>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        boxShadow: '0 2px 12px rgba(7,59,76,0.08)',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        overflow: 'hidden',
        gap: 0,
      }}>
        {/* Image */}
        <div style={{ background: '#f0f4f5', aspectRatio: '4/3' }}>
          {product.image ? (
            <img
              src={api.imageUrl(product.image)}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cdd8db', fontSize: '4rem' }}>📦</div>
          )}
        </div>

        {/* Details */}
        <div style={{ padding: '32px' }}>
          <div style={{ marginBottom: '8px', color: '#5a7a85', fontSize: '0.85rem' }}>
            {CATEGORY_LABELS[product.category] || product.category}
          </div>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '16px', lineHeight: 1.3 }}>{product.name}</h1>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
            <GradeBadge grade={product.grade} />
            <span style={{ fontSize: '0.85rem', color: '#5a7a85' }}>
              {GRADE_LABELS[product.grade] || product.grade}
            </span>
          </div>

          {product.battery !== null && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: '6px' }}>Battery health</div>
              <BatteryBar value={product.battery} />
            </div>
          )}

          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '1.6rem',
            fontWeight: 700,
            color: '#073B4C',
            marginBottom: '16px',
          }}>
            {formatMoney(product.price)}
          </div>

          {product.description && (
            <p style={{ color: '#5a7a85', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '20px' }}>
              {product.description}
            </p>
          )}

          <div style={{ marginBottom: '20px', fontSize: '0.9rem', color: soldOut ? '#EF476F' : '#06D6A0', fontWeight: 600 }}>
            {soldOut ? 'Sold out' : `In stock: ${product.stock}`}
          </div>

          {!soldOut && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #e0e8ea', borderRadius: '8px', overflow: 'hidden' }}>
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  style={{ padding: '8px 14px', border: 'none', background: '#f0f4f5', fontSize: '1.1rem', cursor: 'pointer' }}
                >−</button>
                <span style={{ padding: '8px 16px', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  style={{ padding: '8px 14px', border: 'none', background: '#f0f4f5', fontSize: '1.1rem', cursor: 'pointer' }}
                >+</button>
              </div>
            </div>
          )}

          <button
            onClick={handleAddToCart}
            disabled={soldOut}
            style={{
              width: '100%',
              padding: '14px',
              background: soldOut ? '#e0e8ea' : (added ? '#06D6A0' : '#073B4C'),
              color: soldOut ? '#a0b4bc' : '#fff',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: soldOut ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {soldOut ? 'Sold out' : added ? '✓ Added to cart' : 'Add to cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
