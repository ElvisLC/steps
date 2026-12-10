import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus, Trash2, Upload, ChevronLeft } from 'lucide-react'
import { api, uploadImage } from '../../lib/api'
import toast from 'react-hot-toast'

const EMPTY = {
  name: '',
  brand: '',
  categoryId: '',
  price: '',
  discount: 0,
  description: '',
  images: [],
  featured: false,
  active: true,
  sizes: [{ size: '', stock: '' }]
}

export default function ProductoForm() {
  const { id } = useParams()
  const editing = !!id
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [categories, setCategories] = useState([])
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    api.get('/categories').then(setCategories).catch(() => {})
    if (editing) {
      api
        .get(`/products/${id}`)
        .then((p) =>
          setForm({
            name: p.name,
            brand: p.brand,
            categoryId: p.categoryId || '',
            price: p.price,
            discount: p.discount,
            description: p.description,
            images: p.images,
            featured: p.featured === 1,
            active: p.active === 1,
            sizes: p.sizes.length ? p.sizes.map((s) => ({ size: s.size, stock: s.stock })) : [{ size: '', stock: '' }]
          })
        )
        .catch((e) => toast.error(e.message))
    }
  }, [id, editing])

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const setSize = (i, key, value) =>
    setForm((f) => ({
      ...f,
      sizes: f.sizes.map((s, idx) => (idx === i ? { ...s, [key]: value } : s))
    }))

  const addSize = () => setForm((f) => ({ ...f, sizes: [...f.sizes, { size: '', stock: '' }] }))
  const removeSize = (i) => setForm((f) => ({ ...f, sizes: f.sizes.filter((_, idx) => idx !== i) }))

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadImage(file)
      set('images', [...form.images, url])
      toast.success('Imagen subida')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    const sizes = form.sizes
      .map((s) => ({ size: String(s.size).trim(), stock: Number(s.stock) }))
      .filter((s) => s.size && !Number.isNaN(s.stock))
    if (sizes.length === 0) {
      toast.error('Agrega al menos una talla con stock')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form, sizes }
      if (editing) {
        await api.put(`/products/${id}`, payload)
        toast.success('Producto actualizado')
      } else {
        await api.post('/products', payload, true)
        toast.success('Producto creado')
      }
      navigate('/admin/productos')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link to="/admin/productos" className="text-xs text-muted hover:text-volt inline-flex items-center gap-1 mb-3">
          <ChevronLeft size={13} /> Volver a productos
        </Link>
        <h1 className="display text-4xl uppercase">{editing ? 'Editar producto' : 'Nuevo producto'}</h1>
      </div>

      <form onSubmit={submit} className="space-y-6">
        {/* Información básica */}
        <section className="border border-line bg-surface p-5 space-y-4">
          <h2 className="font-display text-xl uppercase text-volt">Información básica</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="label">Nombre del modelo *</label>
              <input id="name" className="input" value={form.name} onChange={(e) => set('name', e.target.value)} required />
            </div>
            <div>
              <label htmlFor="brand" className="label">Marca</label>
              <input id="brand" className="input" value={form.brand} onChange={(e) => set('brand', e.target.value)} placeholder="Nike, Jordan, Adidas…" />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="category" className="label">Categoría</label>
              <select id="category" className="input" value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
                <option value="" className="bg-surface">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-surface">{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="price" className="label">Precio (USD) *</label>
              <input id="price" type="number" min="0" step="0.01" className="input" value={form.price} onChange={(e) => set('price', e.target.value)} required />
            </div>
            <div>
              <label htmlFor="discount" className="label">Descuento (%)</label>
              <input id="discount" type="number" min="0" max="100" className="input" value={form.discount} onChange={(e) => set('discount', e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="description" className="label">Descripción</label>
            <textarea
              id="description"
              rows={4}
              className="input"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Cuenta qué hace especial a este modelo…"
            />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} className="w-4 h-4 accent-[#d4ff3f]" />
              Destacado en la portada
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} className="w-4 h-4 accent-[#d4ff3f]" />
              Visible en la tienda
            </label>
          </div>
        </section>

        {/* Imágenes */}
        <section className="border border-line bg-surface p-5 space-y-4">
          <h2 className="font-display text-xl uppercase text-volt">Imágenes</h2>
          <div className="flex flex-wrap gap-3">
            {form.images.map((img, i) => (
              <div key={i} className="relative w-24 h-24 border border-line group">
                <img src={img} alt={`Imagen ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => set('images', form.images.filter((_, idx) => idx !== i))}
                  className="absolute -top-2 -right-2 bg-danger text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label={`Quitar imagen ${i + 1}`}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            <label className="w-24 h-24 border border-dashed border-line flex flex-col items-center justify-center gap-1 text-muted hover:border-volt hover:text-volt transition-colors cursor-pointer">
              <Upload size={18} />
              <span className="text-[10px] uppercase tracking-wider">{uploading ? 'Subiendo…' : 'Subir'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
          </div>
          <p className="text-xs text-muted">También puedes pegar una URL de imagen en la lista de abajo (botón «Agregar por URL»).</p>
          <div className="flex flex-wrap gap-2">
            {form.images.map((img, i) => (
              <input
                key={`url-${i}`}
                value={img}
                onChange={(e) => set('images', form.images.map((x, idx) => (idx === i ? e.target.value : x)))}
                className="input !py-1.5 !text-xs max-w-xs"
                aria-label={`URL imagen ${i + 1}`}
              />
            ))}
            <button type="button" onClick={() => set('images', [...form.images, ''])} className="text-xs text-volt hover:underline px-2">
              + Agregar por URL
            </button>
          </div>
        </section>

        {/* Tallas y stock */}
        <section className="border border-line bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl uppercase text-volt">Tallas y stock</h2>
            <button type="button" onClick={addSize} className="text-sm text-volt hover:underline inline-flex items-center gap-1.5">
              <Plus size={15} /> Agregar talla
            </button>
          </div>
          <div className="space-y-2.5">
            {form.sizes.map((s, i) => (
              <div key={i} className="flex gap-3 items-center">
                <input
                  value={s.size}
                  onChange={(e) => setSize(i, 'size', e.target.value)}
                  placeholder="Talla (ej. 9.5)"
                  className="input !w-36"
                  aria-label={`Talla ${i + 1}`}
                />
                <input
                  type="number"
                  min="0"
                  value={s.stock}
                  onChange={(e) => setSize(i, 'stock', e.target.value)}
                  placeholder="Stock"
                  className="input !w-28"
                  aria-label={`Stock talla ${i + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeSize(i)}
                  className="p-2.5 text-muted hover:text-danger transition-colors"
                  aria-label={`Quitar talla ${i + 1}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-volt">
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear producto'}
          </button>
          <Link to="/admin/productos" className="btn-ghost">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}
