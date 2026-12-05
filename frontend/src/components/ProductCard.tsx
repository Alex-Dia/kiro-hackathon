import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { formatVND, GRADE_LABELS, GRADE_COLORS, GRADE_TEXT_COLORS, imageUrl } from '../utils';
import './ProductCard.css';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const isSoldOut = product.stock === 0;

  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-card-image">
        <img
          src={imageUrl(product.image)}
          alt={product.name}
          loading="lazy"
        />
        {isSoldOut && <div className="sold-out-overlay">Hết hàng</div>}
      </div>
      <div className="product-card-body">
        <div className="product-card-badges">
          <span
            className="badge"
            style={{
              background: GRADE_COLORS[product.grade],
              color: GRADE_TEXT_COLORS[product.grade],
            }}
          >
            {product.grade} · {GRADE_LABELS[product.grade]}
          </span>
          {product.battery !== null && (
            <span className="battery-info mono">{product.battery}%</span>
          )}
        </div>
        <h3 className="product-card-name">{product.name}</h3>
        <p className="product-card-price mono">{formatVND(product.price)}</p>
        {isSoldOut && <p className="sold-out">Hết hàng</p>}
      </div>
    </Link>
  );
}
