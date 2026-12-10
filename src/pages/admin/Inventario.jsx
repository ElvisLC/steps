import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus, Search } from 'lucide-react'
import { api } from '../../lib/api'
import toast from 'react-hot-toast'

export default function Inventario() {
  const [rows, setRows] = useState(null)
  const [query, setQuery] = useState('')

  const load = () => {
    api.get('/inventory').then(setRows).catch((e) => toast.error(e.message))
  }
  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    if (!rows) return null
    if (!query.trim()) return rows
    const q = query.toLowerCase()
    return rows.filter(
      (r) => r.name.toLowerCase().includes(q) || r.brand.toLowerCase().includes(q) || r.size.includes(q)
    )
  }, [rows, query])

  const adjust = async (row, delta) => {
    try {
      const { stock } = await api.post('/inventory/adjust', {
        productId: row.product_id,
        size: row.size,
        delta
      }, true)
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, stock } : r)))
      toast.success(`${row.name} · ${row.size} US → ${stock} en stock`)
    } catch (e) {
      toast.error(e.message)
    }
  }

  const totalStock = filtered?.reduce((s, r) => s + r.stock, 0) || 0
  const lowCount = filtered?.filter((r) => r.stock <= 2).length || 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-4xl uppercase">Inventario</h1>
        <p className="text-sm text-muted mt-1">
          Stock por talla. {rows ? `${totalStock} pares en total · ${lowCount} tallas con stock bajo.` : 'Cargando…'}
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por modelo, marca o talla…"
          className="input pl-10"
          aria-label="Buscar en inventario"
        />
      </div>

      <div className="border border-line overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="bg-surface text-left text-xs uppercase tracking-wider text-muted">
              <th className="p-3.5 font-semibold">Producto</th>
              <th className="p-3.5 font-semibold">Talla (US)</th>
              <th className="p-3.5 font-semibold">Stock</th>
              <th className="p-3.5 font-semibold text-right">Ajuste</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {(filtered || []).map((row) => (
              <tr key={row.id} className="hover:bg-white/[0.02]">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    {row.image ? (
                      <img src={row.image} alt="" className="w-10 h-10 object-cover border border-line" />
                    ) : (
                      <span className="w-10 h-10 bg-surface-2 border border-line" />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold truncate max-w-[240px]">{row.brand} {row.name}</p>
                      {!row.active && <span className="text-[10px] uppercase text-muted">Oculto</span>}
                    </div>
                  </div>
                </td>
                <td className="p-3.5 font-semibold tabular-nums">{row.size}</td>
                <td className="p-3.5">
                  <span
                    className={`inline-block min-w-[2.5rem] text-center font-bold tabular-nums px-2 py-1 border ${
                      row.stock === 0
                        ? 'text-danger border-danger/40 bg-danger/10'
                        : row.stock <= 2
                          ? 'text-amber-400 border-amber-400/40 bg-amber-400/10'
                          : 'border-line'
                    }`}
                  >
                    {row.stock}
                  </span>
                </td>
                <td className="p-3.5">
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => adjust(row, -1)}
                      disabled={row.stock === 0}
                      className="p-2 border border-line hover:border-danger hover:text-danger transition-colors disabled:opacity-30"
                      aria-label={`Restar 1 a ${row.name} talla ${row.size}`}
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      onClick={() => adjust(row, 1)}
                      className="p-2 border border-line hover:border-volt hover:text-volt transition-colors"
                      aria-label={`Sumar 1 a ${row.name} talla ${row.size}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
