import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, PackageOpen } from 'lucide-react'
import { api } from '../../lib/api'
import { fmtUSD } from '../../lib/order'
import toast from 'react-hot-toast'

export default function Productos() {
  const [products, setProducts] = useState(null)
  const [query, setQuery] = useState('')

  const load = () => {
    api
      .get('/products?all=1')
      .then(setProducts)
      .catch((e) => toast.error(e.message))
  }

  useEffect(() => {
    load()
  }, [])

  const remove = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.brand} ${p.name}"? Esta acción no se puede deshacer.`)) return
    try {
      await api.del(`/products/${p.id}`)
      toast.success('Producto eliminado')
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  const filtered = products?.filter((p) =>
    `${p.brand} ${p.name} ${p.categoryName || ''}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display text-4xl uppercase">Productos</h1>
          <p className="text-sm text-muted mt-1">{products ? `${products.length} modelos registrados.` : 'Cargando…'}</p>
        </div>
        <Link to="/admin/productos/nuevo" className="btn-volt">
          <Plus size={16} /> Nuevo producto
        </Link>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar modelo o marca…"
          className="input pl-10"
          aria-label="Buscar productos"
        />
      </div>

      {products && filtered.length === 0 ? (
        <div className="border border-line bg-surface p-10 text-center">
          <PackageOpen size={36} className="text-muted/50 mx-auto mb-3" />
          <p className="font-display text-xl uppercase">Sin productos</p>
          <p className="text-sm text-muted mt-1">Empieza agregando tu primer modelo.</p>
        </div>
      ) : (
        <div className="border border-line overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="bg-surface text-left text-xs uppercase tracking-wider text-muted">
                <th className="p-3.5 font-semibold">Producto</th>
                <th className="p-3.5 font-semibold">Categoría</th>
                <th className="p-3.5 font-semibold">Precio</th>
                <th className="p-3.5 font-semibold">Stock</th>
                <th className="p-3.5 font-semibold">Estado</th>
                <th className="p-3.5 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {(filtered || []).map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      {p.images?.[0] ? (
                        <img src={p.images[0]} alt="" className="w-11 h-11 object-cover border border-line" />
                      ) : (
                        <span className="w-11 h-11 bg-surface-2 border border-line flex items-center justify-center font-display text-white/20">S</span>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold truncate max-w-[220px]">{p.brand} {p.name}</p>
                        <p className="text-xs text-muted">/{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-muted">{p.categoryName || '—'}</td>
                  <td className="p-3.5">
                    <span className="tabular-nums font-semibold">{fmtUSD(p.finalPrice)}</span>
                    {p.discount > 0 && (
                      <span className="ml-2 text-xs bg-volt text-black px-1.5 py-0.5 font-bold">-{p.discount}%</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <span className={`tabular-nums font-semibold ${p.stockTotal === 0 ? 'text-danger' : ''}`}>
                      {p.stockTotal}
                    </span>
                    <span className="text-muted text-xs"> pares</span>
                  </td>
                  <td className="p-3.5">
                    {!p.active ? (
                      <span className="text-xs text-muted">Oculto</span>
                    ) : p.outOfStock ? (
                      <span className="text-xs text-danger">Agotado</span>
                    ) : (
                      <span className="text-xs text-emerald-400">Activo</span>
                    )}
                    {p.featured === 1 && (
                      <span className="ml-2 text-xs text-volt">★</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <div className="flex justify-end gap-1.5">
                      <Link
                        to={`/admin/productos/${p.id}/editar`}
                        className="p-2 border border-line hover:border-volt hover:text-volt transition-colors"
                        aria-label={`Editar ${p.name}`}
                      >
                        <Pencil size={15} />
                      </Link>
                      <button
                        onClick={() => remove(p)}
                        className="p-2 border border-line hover:border-danger hover:text-danger transition-colors"
                        aria-label={`Eliminar ${p.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
