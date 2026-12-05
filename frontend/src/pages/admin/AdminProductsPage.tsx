import { useState, useEffect, useRef } from 'react';
import type { Product, Grade, Category } from '../../types';
import { formatVND, GRADE_LABELS, GRADE_COLORS, GRADE_TEXT_COLORS, CATEGORY_LABELS } from '../../utils';
import './AdminProductsPage.css';

const GRADES: Grade[] = ['A', 'B', 'C', 'Parts'];
const CATEGORIES: Category[] = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien'];
const BATTERY_CATEGORIES: Category[] = ['laptop', 'dien-thoai', 'may-tinh-bang'];

interface ProductForm {
  id: string;
  name: string;
  category: Category;
  grade: Grade;
  battery: string;
  price: string;
  stock: string;
  description: string;
  image: string;
}

function emptyForm(): ProductForm {
  return { id: '', name: '', category: 'laptop', grade: 'A', battery: '', price: '', stock: '', description: '', image: '' };
}

function productToForm(p: Product): ProductForm {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    grade: p.grade,
    battery: p.battery !== null ? String(p.battery) : '',
    price: String(p.price),
    stock: String(p.stock),
    description: p.description,
    image: p.image ?? '',
  };
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ProductForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const modalRef = useRef<HTMLDialogElement>(null);

  function fetchProducts() {
    fetch('/api/products')
      .then(r => r.json())
      .then((data: Product[]) => { setProducts(data); setLoading(false); })
      .catch(() => setLoading(false));
  }

  useEffect(() => { fetchProducts(); }, []);
  useEffect(() => {
    if (editing) modalRef.current?.showModal();
    else modalRef.current?.close();
  }, [editing]);

  function openNew() {
    setIsNew(true);
    setEditing(emptyForm());
    setFormError('');
  }

  function openEdit(p: Product) {
    setIsNew(false);
    setEditing(productToForm(p));
    setFormError('');
  }

  function closeModal() {
    setEditing(null);
    setFormError('');
  }

  function needsBattery(cat: Category) {
    return BATTERY_CATEGORIES.includes(cat);
  }

  async function handleSave() {
    if (!editing) return;
    setFormError('');
    if (!editing.name.trim()) { setFormError('Vui lòng nhập tên sản phẩm.'); return; }
    if (!editing.price.trim() || isNaN(Number(editing.price))) { setFormError('Giá không hợp lệ.'); return; }
    if (!editing.stock.trim() || isNaN(Number(editing.stock))) { setFormError('Tồn kho không hợp lệ.'); return; }
    if (needsBattery(editing.category) && (editing.battery === '' || isNaN(Number(editing.battery)))) {
      setFormError('Pin (%) là bắt buộc cho danh mục này.');
      return;
    }
    const payload = {
      name: editing.name.trim(),
      category: editing.category,
      grade: editing.grade,
      battery: needsBattery(editing.category) ? Number(editing.battery) : null,
      price: Number(editing.price),
      stock: Number(editing.stock),
      description: editing.description.trim(),
      image: editing.image.trim() || null,
    };
    const url = isNew ? '/api/products' : `/api/products/${editing.id}`;
    const method = isNew ? 'POST' : 'PUT';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json();
      setFormError(data.detail ?? 'Lưu thất bại.');
      return;
    }
    fetchProducts();
    closeModal();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    setDeleteConfirm(null);
    fetchProducts();
  }

  return (
    <div className="container admin-page">
      <div className="admin-header">
        <h1>Sản phẩm</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Thêm sản phẩm</button>
      </div>

      {loading ? <p>Đang tải...</p> : (
        <div className="card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tên</th>
                <th>Danh mục</th>
                <th>Tình trạng</th>
                <th>Pin</th>
                <th>Giá</th>
                <th>Tồn kho</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{CATEGORY_LABELS[p.category]}</td>
                  <td>
                    <span className="badge" style={{ background: GRADE_COLORS[p.grade], color: GRADE_TEXT_COLORS[p.grade] }}>
                      {p.grade}
                    </span>
                  </td>
                  <td className="mono">{p.battery !== null ? `${p.battery}%` : '—'}</td>
                  <td className="mono">{formatVND(p.price)}</td>
                  <td className="mono">{p.stock}</td>
                  <td className="actions-cell">
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>Sửa</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(p.id)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product edit/add modal */}
      <dialog ref={modalRef} className="product-modal" onClose={closeModal}>
        {editing && (
          <div className="modal-inner">
            <h2>{isNew ? 'Thêm sản phẩm' : 'Sửa sản phẩm'}</h2>
            <div className="form-group">
              <label>Tên sản phẩm</label>
              <input className="form-control" value={editing.name}
                onChange={e => setEditing(f => f && ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Danh mục</label>
                <select className="form-control" value={editing.category}
                  onChange={e => setEditing(f => f && ({ ...f, category: e.target.value as Category }))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Tình trạng</label>
                <select className="form-control" value={editing.grade}
                  onChange={e => setEditing(f => f && ({ ...f, grade: e.target.value as Grade }))}>
                  {GRADES.map(g => <option key={g} value={g}>{g} · {GRADE_LABELS[g]}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Giá (VND)</label>
                <input className="form-control" type="number" value={editing.price}
                  onChange={e => setEditing(f => f && ({ ...f, price: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Tồn kho</label>
                <input className="form-control" type="number" value={editing.stock}
                  onChange={e => setEditing(f => f && ({ ...f, stock: e.target.value }))} />
              </div>
              {needsBattery(editing.category) && (
                <div className="form-group">
                  <label>Pin (%)</label>
                  <input className="form-control" type="number" min="0" max="100" value={editing.battery}
                    onChange={e => setEditing(f => f && ({ ...f, battery: e.target.value }))} />
                </div>
              )}
            </div>
            <div className="form-group">
              <label>Mô tả</label>
              <textarea className="form-control" rows={3} value={editing.description}
                onChange={e => setEditing(f => f && ({ ...f, description: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Ảnh (đường dẫn tương đối từ seed/)</label>
              <input className="form-control" placeholder="images/ten-anh.jpg" value={editing.image}
                onChange={e => setEditing(f => f && ({ ...f, image: e.target.value }))} />
            </div>
            {formError && <p className="error-msg">{formError}</p>}
            <div className="modal-actions">
              <button className="btn btn-ghost" type="button" onClick={closeModal}>Hủy</button>
              <button className="btn btn-primary" type="button" onClick={handleSave}>Lưu</button>
            </div>
          </div>
        )}
      </dialog>

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div className="confirm-overlay">
          <div className="card confirm-dialog">
            <p>Xác nhận xóa sản phẩm này?</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>Hủy</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
