import { useState, useEffect } from 'react';
import type { Product, Grade, Category } from '../types';
import { GRADE_LABELS, CATEGORY_LABELS } from '../utils';
import ProductCard from '../components/ProductCard';
import './HomePage.css';

const GRADES: Grade[] = ['A', 'B', 'C', 'Parts'];
const CATEGORIES: Category[] = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien'];
type SortKey = '' | 'price-asc' | 'price-desc' | 'battery-asc' | 'battery-desc';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [grade, setGrade] = useState<Grade | ''>('');
  const [sort, setSort] = useState<SortKey>('');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (grade) params.set('grade', grade);
    fetch(`/api/products?${params}`)
      .then(r => r.json())
      .then((data: Product[]) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [search, category, grade]);

  let sorted = [...products];
  if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
  else if (sort === 'battery-asc') sorted.sort((a, b) => (a.battery ?? -1) - (b.battery ?? -1));
  else if (sort === 'battery-desc') sorted.sort((a, b) => (b.battery ?? -1) - (a.battery ?? -1));

  return (
    <div className="container home-page">
      <div className="home-hero">
        <h1>Thiết bị đã qua sử dụng</h1>
        <p className="hero-sub">Đã kiểm tra, có nguồn gốc. Không có gì giấu giếm.</p>
      </div>

      <div className="home-filters">
        <input
          className="form-control search-input"
          type="text"
          placeholder="Tìm kiếm theo tên..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="form-control"
          value={category}
          onChange={e => setCategory(e.target.value as Category | '')}
        >
          <option value="">Tất cả danh mục</option>
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
        <select
          className="form-control"
          value={grade}
          onChange={e => setGrade(e.target.value as Grade | '')}
        >
          <option value="">Tất cả tình trạng</option>
          {GRADES.map(g => (
            <option key={g} value={g}>{g} · {GRADE_LABELS[g]}</option>
          ))}
        </select>
        <select
          className="form-control"
          value={sort}
          onChange={e => setSort(e.target.value as SortKey)}
        >
          <option value="">Mặc định</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
          <option value="battery-desc">Pin cao nhất</option>
          <option value="battery-asc">Pin thấp nhất</option>
        </select>
      </div>

      {loading ? (
        <p className="loading-msg">Đang tải...</p>
      ) : sorted.length === 0 ? (
        <p className="empty-msg">Không tìm thấy sản phẩm nào.</p>
      ) : (
        <div className="product-grid">
          {sorted.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
