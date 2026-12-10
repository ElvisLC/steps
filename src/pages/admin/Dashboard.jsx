import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, Boxes, ReceiptText, DollarSign, AlertTriangle } from 'lucide-react'
import { api } from '../../lib/api'
import { fmtUSD } from '../../lib/order'

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/stats').then(setStats).catch(() => {})
  }, [])

  if (!stats) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 skeleton" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 skeleton" />
          ))}
        </div>
      </div>
    )
  }

  const cards = [
    { label: 'Productos activos', value: stats.products, icon: Package },
    { label: 'Pares en stock', value: stats.stock, icon: Boxes },
    { label: 'Ventas del mes', value: stats.salesMonth, icon: ReceiptText },
    { label: 'Ingresos del mes', value: fmtUSD(stats.revenueMonth), icon: DollarSign }
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="display text-4xl uppercase">Dashboard</h1>
        <p className="text-sm text-muted mt-1">Resumen general de la tienda.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((card) => (
          <div key={card.label} className="border border-line bg-surface p-5">
            <card.icon size={20} className="text-volt mb-3" />
            <p className="font-display text-3xl tabular-nums">{card.value}</p>
            <p className="text-xs text-muted mt-1 uppercase tracking-wider">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Stock bajo */}
        <div className="border border-line bg-surface">
          <div className="flex items-center gap-2 p-4 border-b border-line">
            <AlertTriangle size={16} className="text-amber-400" />
            <h2 className="font-semibold text-sm uppercase tracking-wider">Stock bajo (≤ 2)</h2>
          </div>
          {stats.lowStock.length === 0 ? (
            <p className="p-4 text-sm text-muted">Todo el inventario está saludable.</p>
          ) : (
            <ul className="divide-y divide-line">
              {stats.lowStock.map((row, i) => (
                <li key={i} className="flex items-center gap-3 p-3.5">
                  {row.image ? (
                    <img src={row.image} alt="" className="w-10 h-10 object-cover border border-line" />
                  ) : (
                    <span className="w-10 h-10 bg-surface-2 border border-line" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{row.name}</p>
                    <p className="text-xs text-muted">Talla {row.size} US</p>
                  </div>
                  <span className={`text-sm font-bold tabular-nums ${row.stock === 0 ? 'text-danger' : 'text-amber-400'}`}>
                    {row.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="p-4 border-t border-line">
            <Link to="/admin/inventario" className="text-sm text-volt hover:underline">
              Ir al inventario →
            </Link>
          </div>
        </div>

        {/* Accesos rápidos */}
        <div className="border border-line bg-surface">
          <h2 className="font-semibold text-sm uppercase tracking-wider p-4 border-b border-line">
            Accesos rápidos
          </h2>
          <div className="p-4 grid sm:grid-cols-2 gap-3">
            <Link to="/admin/productos/nuevo" className="border border-line hover:border-volt transition-colors p-4">
              <p className="font-semibold text-sm">Nuevo producto</p>
              <p className="text-xs text-muted mt-1">Agrega un modelo con tallas y stock.</p>
            </Link>
            <Link to="/admin/ventas" className="border border-line hover:border-volt transition-colors p-4">
              <p className="font-semibold text-sm">Registrar venta</p>
              <p className="text-xs text-muted mt-1">Anota pedidos recibidos por WhatsApp.</p>
            </Link>
            <Link to="/admin/categorias" className="border border-line hover:border-volt transition-colors p-4">
              <p className="font-semibold text-sm">Categorías</p>
              <p className="text-xs text-muted mt-1">Streetwear, basket, running y más.</p>
            </Link>
            <Link to="/" className="border border-line hover:border-volt transition-colors p-4">
              <p className="font-semibold text-sm">Ver tienda</p>
              <p className="text-xs text-muted mt-1">Así la ven tus clientes.</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
