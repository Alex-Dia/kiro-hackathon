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
            </div>
          </div>
        </div>
      )}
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
