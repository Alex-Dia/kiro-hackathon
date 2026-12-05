<<<<<<< HEAD
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, Product } from '../api';
import { GradeBadge } from '../components/GradeBadge';
import { formatMoney, CATEGORY_LABELS } from '../format';

const GRADES = ['A', 'B', 'C', 'Parts'];
const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien'];
const SEED_IMAGES = [
  'images/macbook-air-m1.jpg',
  'images/thinkpad-t14.jpg',
  'images/dell-xps-13.jpg',
  'images/iphone-13-pro.jpg',
  'images/pixel-6.jpg',
  'images/fairphone-4.jpg',
  'images/ipad-9th-generation.jpg',
  'images/galaxy-tab-s8-ultra.jpg',
  'images/usb-c-charger-20w.jpg',
  'images/airpods-pro.jpg',
];

type FormData = {
  name: string;
  category: string;
  grade: string;
  battery: string;
  price: string;
  stock: string;
  description: string;
  image: string;
};

const emptyForm: FormData = {
  name: '', category: 'laptop', grade: 'A', battery: '',
  price: '', stock: '0', description: '', image: '',
};

function productToForm(p: Product): FormData {
  return {
    name: p.name,
    category: p.category,
    grade: p.grade,
    battery: p.battery != null ? String(p.battery) : '',
    price: String(p.price),
    stock: String(p.stock),
    description: p.description || '',
    image: p.image || '',
  };
}

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null); // product id or 'new'
  const [form, setForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  function load() {
    api.getProducts().then(setProducts).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function startNew() {
    setEditing('new');
    setForm(emptyForm);
    setError('');
  }

  function startEdit(p: Product) {
    setEditing(p.id);
    setForm(productToForm(p));
    setError('');
  }

  function cancel() {
    setEditing(null);
    setError('');
  }

  async function save() {
    setError('');
    const needsBattery = ['laptop', 'dien-thoai', 'may-tinh-bang'].includes(form.category);
    const battery = form.battery !== '' ? parseInt(form.battery) : null;
    if (needsBattery && battery === null) {
      setError('Battery is required for this category');
      return;
    }
    if (!form.name.trim()) { setError('Name is required'); return; }
    if (!form.price || isNaN(Number(form.price))) { setError('Valid price is required'); return; }

    const payload = {
      name: form.name,
      category: form.category,
      grade: form.grade,
      battery,
      price: parseInt(form.price),
      stock: parseInt(form.stock) || 0,
      description: form.description || undefined,
      image: form.image || undefined,
    };

    setSaving(true);
    try {
      if (editing === 'new') {
        await api.createProduct(payload);
      } else if (editing) {
        await api.updateProduct(editing, payload);
      }
      setEditing(null);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id: string) {
    try {
      await api.deleteProduct(id);
      setDeleteConfirm(null);
      load();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  const f = (k: keyof FormData, label: string, type = 'text', extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div style={{ marginBottom: '12px' }}>
      <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>{label}</label>
      <input
        type={type}
        value={form[k]}
        onChange={e => setForm(prev => ({ ...prev, [k]: e.target.value }))}
        style={inputSt}
        {...extra}
      />
    </div>
  );

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ marginBottom: '4px' }}>Products</h1>
          <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem' }}>
            <Link to="/admin/products" style={{ color: '#06D6A0', fontWeight: 600 }}>Products</Link>
            <Link to="/admin/orders" style={{ color: '#5a7a85' }}>Orders</Link>
            <Link to="/admin/stats" style={{ color: '#5a7a85' }}>Overview</Link>
          </div>
        </div>
        <button onClick={startNew} style={btnPrimary}>+ Add product</button>
      </div>

      {/* Form */}
      {editing !== null && (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)', marginBottom: '24px' }}>
          <h2 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>{editing === 'new' ? 'New product' : 'Edit product'}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
            {f('name', 'Name')}
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Category</label>
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} style={inputSt}>
                {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Grade</label>
              <select value={form.grade} onChange={e => setForm(p => ({ ...p, grade: e.target.value }))} style={inputSt}>
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            {f('battery', 'Battery %', 'number', { min: 0, max: 100 })}
            {f('price', 'Price (VND)', 'number', { min: 0 })}
            {f('stock', 'Stock', 'number', { min: 0 })}
            <div style={{ gridColumn: '1/-1', marginBottom: '12px' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Image</label>
              <select value={form.image} onChange={e => setForm(p => ({ ...p, image: e.target.value }))} style={inputSt}>
                <option value="">No image</option>
                {SEED_IMAGES.map(img => <option key={img} value={img}>{img.replace('images/', '')}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1/-1', marginBottom: '12px' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                style={{ ...inputSt, height: '80px', resize: 'vertical' }}
              />
            </div>
          </div>
          {error && <div style={{ color: '#EF476F', marginBottom: '12px', fontSize: '0.9rem' }}>{error}</div>}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={save} disabled={saving} style={btnPrimary}>{saving ? 'Saving...' : 'Save'}</button>
            <button onClick={cancel} style={btnSecondary}>Cancel</button>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <p style={{ textAlign: 'center', color: '#5a7a85', padding: '48px' }}>Loading...</p>
      ) : (
        <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(7,59,76,0.08)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0f4f5' }}>
                {['Name', 'Category', 'Grade', 'Battery', 'Price', 'Stock', ''].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 600, color: '#5a7a85', letterSpacing: '0.03em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => (
                <tr key={p.id} style={{ borderTop: i > 0 ? '1px solid #f0f4f5' : 'none' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 500 }}>{p.name}</td>
                  <td style={{ padding: '12px 16px', color: '#5a7a85', fontSize: '0.9rem' }}>{CATEGORY_LABELS[p.category] || p.category}</td>
                  <td style={{ padding: '12px 16px' }}><GradeBadge grade={p.grade} showLabel={false} /></td>
                  <td style={{ padding: '12px 16px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>{p.battery != null ? `${p.battery}%` : '—'}</td>
                  <td style={{ padding: '12px 16px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }}>{formatMoney(p.price)}</td>
                  <td style={{ padding: '12px 16px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem', color: p.stock === 0 ? '#EF476F' : undefined }}>{p.stock}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => startEdit(p)} style={btnSmall}>Edit</button>
                      <button onClick={() => setDeleteConfirm(p.id)} style={{ ...btnSmall, color: '#EF476F' }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(7,59,76,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: '#fff', borderRadius: '14px', padding: '28px', maxWidth: '380px', width: '100%', boxShadow: '0 8px 32px rgba(7,59,76,0.2)' }}>
            <h3 style={{ marginBottom: '12px' }}>Delete product?</h3>
            <p style={{ color: '#5a7a85', marginBottom: '20px', fontSize: '0.9rem' }}>
              This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => deleteProduct(deleteConfirm)} style={{ ...btnPrimary, background: '#EF476F' }}>Delete</button>
              <button onClick={() => setDeleteConfirm(null)} style={btnSecondary}>Cancel</button>
=======
import { useEffect, useState } from 'react'
import { fetchProducts, createProduct, updateProduct } from '../api'; import type { Product } from '../api'
import { formatVND, CATEGORIES, GRADES } from '../utils'
import GradeBadge from '../components/GradeBadge'
import { Link } from 'react-router-dom'

const EMPTY: Omit<Product, 'id'> = {
  name: '', category: 'Laptop', grade: 'A', battery: null,
  price: 0, stock: 0, description: '', image: null,
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetchProducts().then(setProducts) }, [])

  function openNew() {
    setEditing({})
    setForm(EMPTY)
    setError('')
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({ name: p.name, category: p.category, grade: p.grade, battery: p.battery, price: p.price, stock: p.stock, description: p.description, image: p.image })
    setError('')
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('Name is required'); return }
    setSaving(true)
    setError('')
    try {
      if (editing && editing.id) {
        const updated = await updateProduct(editing.id, form)
        setProducts(ps => ps.map(p => p.id === updated.id ? updated : p))
      } else {
        const created = await createProduct(form)
        setProducts(ps => [...ps, created])
      }
      setEditing(null)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const needsBattery = ['Laptop', 'Phone', 'Tablet'].includes(form.category)

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      {/* Nav */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <span style={{ ...navLink, background: '#073B4C', color: '#CDD8DB', cursor: 'default' }}>📦 Products</span>
        <Link to="/admin/orders" style={navLink}>🛒 Orders</Link>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontFamily: 'Instrument Sans, sans-serif', color: '#073B4C', margin: 0 }}>Products</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => fetchProducts().then(setProducts)} style={{ background: '#f0f4f5', border: 'none', borderRadius: 6, padding: '8px 14px', cursor: 'pointer', fontSize: 13 }}>
            ↻ Refresh
          </button>
          <button data-testid="add-product-btn" onClick={openNew} style={{ background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 700, cursor: 'pointer' }}>
            + Add product
          </button>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8, overflow: 'hidden' }}>
          <thead>
            <tr style={{ background: '#073B4C', color: '#CDD8DB' }}>
              <th style={th}>Name</th>
              <th style={th}>Category</th>
              <th style={th}>Grade</th>
              <th style={th}>Battery</th>
              <th style={th}>Price</th>
              <th style={th}>Stock</th>
              <th style={th}></th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} data-testid={`admin-product-row-${p.id}`} style={{ borderBottom: '1px solid #f0f4f5' }}>
                <td style={td}>{p.name}</td>
                <td style={td}>{p.category}</td>
                <td style={td}><GradeBadge grade={p.grade} /></td>
                <td style={td}>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                <td style={{ ...td, fontFamily: 'JetBrains Mono, monospace' }}>{formatVND(p.price)}</td>
                <td style={td}>
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 600,
                    color: p.stock === 0 ? '#EF476F' : p.stock <= 3 ? '#F78C6B' : '#073B4C',
                  }}>
                    {p.stock === 0 ? 'Sold out' : p.stock}
                  </span>
                </td>
                <td style={td}>
                  <button data-testid={`edit-product-${p.id}`} onClick={() => openEdit(p)} style={{ background: '#118AB2', color: '#fff', border: 'none', borderRadius: 4, padding: '4px 10px', cursor: 'pointer', fontSize: 13 }}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 28, width: 460, maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginTop: 0, fontFamily: 'Instrument Sans, sans-serif' }}>{editing.id ? 'Edit product' : 'New product'}</h3>
            <Field label="Name">
              <input data-testid="product-form-name" style={input} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </Field>
            <Field label="Category">
              <select data-testid="product-form-category" style={input} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value, battery: ['Laptop','Phone','Tablet'].includes(e.target.value) ? (f.battery ?? 100) : null }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Grade">
              <select data-testid="product-form-grade" style={input} value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))}>
                {GRADES.map(g => <option key={g}>{g}</option>)}
              </select>
            </Field>
            {needsBattery && (
              <Field label="Battery %">
                <input data-testid="product-form-battery" style={input} type="number" min={0} max={100} value={form.battery ?? ''} onChange={e => setForm(f => ({ ...f, battery: Number(e.target.value) }))} />
              </Field>
            )}
            <Field label="Price (VND)">
              <input data-testid="product-form-price" style={input} type="number" min={0} value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))} />
            </Field>
            <Field label="Stock">
              <input data-testid="product-form-stock" style={input} type="number" min={0} value={form.stock} onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))} />
            </Field>
            <Field label="Description">
              <textarea style={{ ...input, height: 80, resize: 'vertical' }} value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </Field>
            <Field label="Image (seed path, optional)">
              <input style={input} value={form.image ?? ''} onChange={e => setForm(f => ({ ...f, image: e.target.value || null }))} placeholder="e.g. images/laptop.jpg" />
            </Field>
            {error && <p style={{ color: '#EF476F', fontSize: 13 }}>{error}</p>}
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button data-testid="save-product-btn" onClick={handleSave} disabled={saving} style={{ background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: 6, padding: '10px 20px', fontWeight: 700, cursor: 'pointer', flex: 1 }}>
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button onClick={() => setEditing(null)} style={{ background: '#f0f4f5', border: 'none', borderRadius: 6, padding: '10px 20px', cursor: 'pointer' }}>Cancel</button>
>>>>>>> xuanan
            </div>
          </div>
        </div>
      )}
<<<<<<< HEAD
    </div>
  );
}

const inputSt: React.CSSProperties = {
  width: '100%', padding: '8px 12px',
  border: '1.5px solid #e0e8ea', borderRadius: '8px',
  fontSize: '0.9rem', color: '#073B4C', background: '#f8fafb',
};

const btnPrimary: React.CSSProperties = {
  padding: '10px 20px', background: '#073B4C', color: '#fff',
  border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
};

const btnSecondary: React.CSSProperties = {
  padding: '10px 20px', background: '#f0f4f5', color: '#073B4C',
  border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
};

const btnSmall: React.CSSProperties = {
  padding: '5px 12px', background: 'transparent', border: '1.5px solid #e0e8ea',
  borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#073B4C', fontWeight: 500,
};
=======
    </main>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: '#073B4C', display: 'block', marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  )
}

const th: React.CSSProperties = { padding: '12px 14px', textAlign: 'left', fontWeight: 600, fontSize: 13 }
const td: React.CSSProperties = { padding: '12px 14px', fontSize: 14 }
const input: React.CSSProperties = { width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cdd8db', fontSize: 14, boxSizing: 'border-box' }
const navLink: React.CSSProperties = {
  display: 'inline-block',
  padding: '7px 16px',
  borderRadius: 6,
  background: '#f0f4f5',
  color: '#073B4C',
  textDecoration: 'none',
  fontSize: 14,
  fontWeight: 600,
}
>>>>>>> xuanan
