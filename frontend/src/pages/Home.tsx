import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Product } from '../api';
import { GradeBadge } from '../components/GradeBadge';
import { BatteryBar } from '../components/BatteryBar';
import { formatMoney, CATEGORY_LABELS } from '../format';

const GRADES = ['A', 'B', 'C', 'Parts'];
const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien'];

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

  const filtered = products
    .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))
    .filter(p => !category || p.category === category)
    .filter(p => !grade || p.grade === grade)
    .sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      if (sort === 'battery_desc') return (b.battery ?? 0) - (a.battery ?? 0);
      return 0;
    });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Refurbished Devices</h1>
        <p style={{ color: '#5a7a85', fontFamily: 'Instrument Serif, serif', fontStyle: 'italic' }}>
          Every device checked, graded, and priced honestly.
        </p>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px',
        background: '#fff', padding: '16px', borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(7,59,76,0.06)',
      }}>
        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)} style={inputStyle}>
          <option value="">All grades</option>
          {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={inputStyle}>
          <option value="">Sort: Default</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="battery_desc">Battery: Best first</option>
        </select>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#5a7a85', padding: '48px' }}>Loading...</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '20px',
        }}>
          {filtered.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
          {filtered.length === 0 && (
            <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#5a7a85', padding: '48px' }}>
              No products found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock === 0;

  return (
    <Link to={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
      <div style={{
        background: '#fff',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(7,59,76,0.08)',
        transition: 'transform 0.15s, box-shadow 0.15s',
        cursor: 'pointer',
        opacity: soldOut ? 0.75 : 1,
      }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(7,59,76,0.14)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.transform = '';
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(7,59,76,0.08)';
        }}
      >
        <div style={{ position: 'relative', aspectRatio: '4/3', background: '#f0f4f5' }}>
          {product.image ? (
            <img
              src={api.imageUrl(product.image)}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cdd8db', fontSize: '2rem' }}>📦</div>
          )}
          {soldOut && (
            <div style={{
              position: 'absolute', inset: 0, background: 'rgba(7,59,76,0.5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem', letterSpacing: '0.05em' }}>Sold out</span>
            </div>
          )}
        </div>
        <div style={{ padding: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#073B4C', flex: 1, marginRight: '8px' }}>
              {product.name}
            </h3>
            <GradeBadge grade={product.grade} showLabel={false} />
          </div>
          {product.battery !== null && (
            <div style={{ marginBottom: '8px' }}>
              <BatteryBar value={product.battery} />
            </div>
          )}
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 600,
            fontSize: '1rem',
            color: '#073B4C',
          }}>
            {formatMoney(product.price)}
          </div>
        </div>
      </div>
    </Link>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  border: '1.5px solid #e0e8ea',
  borderRadius: '8px',
  fontSize: '0.9rem',
  color: '#073B4C',
  background: '#f8fafb',
  outline: 'none',
  minWidth: '160px',
};
