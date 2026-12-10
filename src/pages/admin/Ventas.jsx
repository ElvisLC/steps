import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, Search } from 'lucide-react'
import { api } from '../../lib/api'
import { fmtUSD } from '../../lib/order'
import toast from 'react-hot-toast'

const STATUS = {
  pendiente: { label: 'Pendiente', cls: 'text-amber-400 border-amber-400/40 bg-amber-400/10' },
  pagado: { label: 'Pagado', cls: 'text-sky-400 border-sky-400/40 bg-sky-400/10' },
  entregado: { label: 'Entregado', cls: 'text-emerald-400 border-emerald-400/40 bg-emerald-400/10' },
  cancelado: { label: 'Cancelado', cls: 'text-danger border-danger/40 bg-danger/10' }
}

export default function Ventas() {
  const [sales, setSales] = useState(null)
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)

  // Formulario de venta
  const [products, setProducts] = useState([])
  const [customer, setCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState('pendiente')
  const [note, setNote] = useState('')
  const [items, setItems] = useState([{ productId: '', size: '', quantity: 1, price: 0 }])

  const load = () => {
    api.get('/sales').then(setSales).catch((e) => toast.error(e.message))
  }
  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (modal) api.get('/products').then(setProducts).catch(() => {})
  }, [modal])

  const filtered = useMemo(() => {
    if (!sales) return null
    let list = [...sales]
    if (from) list = list.filter((s) => s.createdAt.slice(0, 10) >= from)
    if (to) list = list.filter((s) => s.createdAt.slice(0, 10) <= to)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (s) => s.customer.toLowerCase().includes(q) || s.phone.includes(q) || s.note.toLowerCase().includes(q)
      )
    }
    return list
  }, [sales, query, from, to])

  const setItem = (i, key, value) =>
    setItems((arr) => arr.map((it, idx) => (idx === i ? { ...it, [key]: value } : it)))

  const selectProduct = (i, productId) => {
    const p = products.find((x) => x.id === Number(productId))
    setItems((arr) =>
      arr.map((it, idx) =>
        idx === i ? { ...it, productId, size: '', price: p ? p.finalPrice : 0 } : it
      )
    )
  }

  const total = items.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.quantity) || 0), 0)

  const submit = async (e) => {
    e.preventDefault()
    const valid = items.filter((it) => it.productId && it.size && Number(it.quantity) > 0)
    if (valid.length === 0) {
      toast.error('Agrega al menos un producto con talla y cantidad')
      return
    }
    setSaving(true)
    try {
      await api.post(
        '/sales',
        {
          customer,
          phone,
          status,
          note,
          total,
          items: valid.map((it) => ({
            productId: Number(it.productId),
            size: it.size,
            quantity: Number(it.quantity),
            price: Number(it.price)
          }))
        },
        true
      )
      toast.success('Venta registrada — stock actualizado')
      setModal(false)
      setCustomer(''); setPhone(''); setStatus('pendiente'); setNote('')
      setItems([{ productId: '', size: '', quantity: 1, price: 0 }])
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (s) => {
    if (!window.confirm(`¿Eliminar la venta de ${s.customer || 'cliente sin nombre'}?`)) return
    try {
      await api.del(`/sales/${s.id}`)
      toast.success('Venta eliminada')
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  const monthRevenue = sales?.filter((s) => s.createdAt.slice(0, 7) === new Date().toISOString().slice(0, 7)).reduce((a, s) => a + s.total, 0) || 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display text-4xl uppercase">Ventas</h1>
          <p className="text-sm text-muted mt-1">
            {sales ? `${sales.length} ventas registradas · ${fmtUSD(monthRevenue)} este mes.` : 'Cargando…'}
          </p>
        </div>
        <button onClick={() => setModal(true)} className="btn-volt">
          <Plus size={16} /> Registrar venta
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cliente, teléfono o nota…"
            className="input pl-10"
            aria-label="Buscar ventas"
          />
        </div>
        <label className="flex items-center gap-2 text-xs text-muted">
          Desde
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input !w-auto !py-2 [color-scheme:dark]" />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted">
          Hasta
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input !w-auto !py-2 [color-scheme:dark]" />
        </label>
      </div>

      {/* Tabla */}
      <div className="border border-line overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead>
            <tr className="bg-surface text-left text-xs uppercase tracking-wider text-muted">
              <th className="p-3.5 font-semibold">Fecha</th>
              <th className="p-3.5 font-semibold">Cliente</th>
              <th className="p-3.5 font-semibold">Productos</th>
              <th className="p-3.5 font-semibold">Total</th>
              <th className="p-3.5 font-semibold">Estado</th>
              <th className="p-3.5 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {(filtered || []).map((s) => (
              <tr key={s.id} className="hover:bg-white/[0.02] align-top">
                <td className="p-3.5 text-muted whitespace-nowrap tabular-nums">{s.createdAt.slice(0, 16).replace('T', ' ')}</td>
                <td className="p-3.5">
                  <p className="font-semibold">{s.customer || '—'}</p>
                  {s.phone && <p className="text-xs text-muted">{s.phone}</p>}
                  {s.note && <p className="text-xs text-muted mt-1 max-w-[180px] truncate" title={s.note}>{s.note}</p>}
                </td>
                <td className="p-3.5">
                  <ul className="space-y-0.5">
                    {s.items.map((it, i) => (
                      <li key={i} className="text-muted">
                        {it.product || 'Producto'} {it.size ? `· ${it.size} US` : ''} × {it.quantity}
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="p-3.5 font-display text-lg tabular-nums">{fmtUSD(s.total)}</td>
                <td className="p-3.5">
                  <span className={`inline-block text-xs font-semibold px-2 py-1 border ${STATUS[s.status]?.cls || STATUS.pendiente.cls}`}>
                    {STATUS[s.status]?.label || s.status}
                  </span>
                </td>
                <td className="p-3.5">
                  <div className="flex justify-end">
                    <button
                      onClick={() => remove(s)}
                      className="p-2 border border-line hover:border-danger hover:text-danger transition-colors"
                      aria-label={`Eliminar venta de ${s.customer}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered && filtered.length === 0 && (
          <p className="p-8 text-sm text-muted text-center">No hay ventas con estos filtros.</p>
        )}
      </div>

      {/* Modal registrar venta */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4" onClick={() => setModal(false)}>
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-line w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto space-y-5"
          >
            <div className="flex justify-between items-start gap-4">
              <div>
                <h2 className="font-display text-2xl uppercase">Registrar venta</h2>
                <p className="text-sm text-muted mt-1">El stock se descuenta automáticamente.</p>
              </div>
              <button type="button" onClick={() => setModal(false)} className="p-2 -m-2 text-muted hover:text-white">✕</button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sale-customer" className="label">Cliente</label>
                <input id="sale-customer" className="input" value={customer} onChange={(e) => setCustomer(e.target.value)} />
              </div>
              <div>
                <label htmlFor="sale-phone" className="label">Teléfono</label>
                <input id="sale-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="58XXXXXXXXXX" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sale-status" className="label">Estado</label>
                <select id="sale-status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                  {Object.entries(STATUS).map(([k, v]) => (
                    <option key={k} value={k} className="bg-surface">{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sale-note" className="label">Nota</label>
                <input id="sale-note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Retiro, envío, pago móvil…" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="label !mb-0">Productos</span>
                <button
                  type="button"
                  onClick={() => setItems((arr) => [...arr, { productId: '', size: '', quantity: 1, price: 0 }])}
                  className="text-xs text-volt hover:underline inline-flex items-center gap-1"
                >
                  <Plus size={13} /> Agregar
                </button>
              </div>
              <div className="space-y-2">
                {items.map((it, i) => {
                  const product = products.find((p) => p.id === Number(it.productId))
                  return (
                    <div key={i} className="grid grid-cols-[1fr_90px_70px_90px_36px] gap-2 items-center">
                      <select
                        value={it.productId}
                        onChange={(e) => selectProduct(i, e.target.value)}
                        className="input !py-2"
                        aria-label={`Producto ${i + 1}`}
                        required
                      >
                        <option value="" className="bg-surface">Seleccionar producto…</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id} className="bg-surface">
                            {p.brand} {p.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={it.size}
                        onChange={(e) => setItem(i, 'size', e.target.value)}
                        className="input !py-2"
                        aria-label={`Talla ${i + 1}`}
                        required
                      >
                        <option value="" className="bg-surface">Talla</option>
                        {(product?.sizes || []).map((s) => (
                          <option key={s.size} value={s.size} className="bg-surface">
                            {s.size} ({s.stock})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={it.quantity}
                        onChange={(e) => setItem(i, 'quantity', e.target.value)}
                        className="input !py-2"
                        aria-label={`Cantidad ${i + 1}`}
                        required
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={it.price}
                        onChange={(e) => setItem(i, 'price', e.target.value)}
                        className="input !py-2"
                        aria-label={`Precio unitario ${i + 1}`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setItems((arr) => arr.filter((_, idx) => idx !== i))}
                        disabled={items.length === 1}
                        className="p-2 text-muted hover:text-danger disabled:opacity-30"
                        aria-label={`Quitar producto ${i + 1}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-4">
              <span className="text-sm text-muted">Total</span>
              <span className="font-display text-3xl text-volt tabular-nums">{fmtUSD(total)}</span>
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-volt flex-1">
                {saving ? 'Guardando…' : 'Guardar venta'}
              </button>
              <button type="button" onClick={() => setModal(false)} className="btn-ghost">Cancelar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
