import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Product } from '../types';
import { formatVND, GRADE_LABELS, GRADE_COLORS, GRADE_TEXT_COLORS, CATEGORY_LABELS, imageUrl } from '../utils';
import { useCartContext } from '../hooks/CartContext';
import './ProductPage.css';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCartContext();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(r => {
        if (!r.ok) throw new Error('not found');
        return r.json();
      })
      .then((data: Product) => {
        setProduct(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="container"><p>Đang tải...</p></div>;
  if (!product) return <div className="container"><p>Không tìm thấy sản phẩm.</p></div>;

  const isSoldOut = product.stock === 0;

  function handleAdd() {
    if (!product) return;
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="container product-page">
      <button className="btn btn-ghost back-btn" onClick={() => navigate(-1)}>
        ← Quay lại
      </button>
      <div className="product-detail">
        <div className="product-detail-image">
          <img src={imageUrl(product.image)} alt={product.name} />
        </div>
        <div className="product-detail-info">
          <div className="detail-category">{CATEGORY_LABELS[product.category]}</div>
          <h1>{product.name}</h1>
          <div className="detail-badges">
            <span
              className="badge"
              style={{
                background: GRADE_COLORS[product.grade],
                color: GRADE_TEXT_COLORS[product.grade],
              }}
            >
              Tình trạng {product.grade} · {GRADE_LABELS[product.grade]}
            </span>
          </div>

          {product.battery !== null && (
            <div className="battery-section">
              <div className="battery-label">
                Pin: <span className="mono">{product.battery}%</span>
              </div>
              <div className="battery-bar-track">
                <div
                  className="battery-bar-fill"
                  style={{ width: `${product.battery}%` }}
                />
              </div>
            </div>
          )}

          <p className="detail-price mono">{formatVND(product.price)}</p>

          <div className="detail-grade-desc">
            <strong>Tình trạng {product.grade}</strong>: {GRADE_LABELS[product.grade]}
          </div>

          <p className="detail-description">{product.description}</p>

          <div className="detail-stock">
            {isSoldOut
              ? <span className="sold-out">Hết hàng</span>
              : <span>Còn <span className="mono">{product.stock}</span> sản phẩm</span>
            }
          </div>

          {!isSoldOut && (
            <div className="add-to-cart-row">
              <div className="qty-picker">
                <button
                  className="btn btn-ghost qty-btn"
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                >−</button>
                <span className="qty-value mono">{qty}</span>
                <button
                  className="btn btn-ghost qty-btn"
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                >+</button>
              </div>
              <button className="btn btn-primary" onClick={handleAdd}>
                {added ? '✓ Đã thêm' : 'Thêm vào giỏ'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
