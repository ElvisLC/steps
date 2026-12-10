import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Seo from '../components/Seo'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { api } from '../lib/api'

const SORTS = [
  { id: 'destacados', label: 'Destacados' },
  { id: 'precio-asc', label: 'Precio: menor a mayor' },
  { id: 'precio-desc', label: 'Precio: mayor a menor' },
  { id: 'nombre', label: 'Nombre' }
]

export default function Tienda() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])
  const [query, setQuery] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const activeCategory = params.get('categoria') || ''
  const sort = params.get('orden') || 'destacados'

  useEffect(() => {
    api.get('/products').then(setProducts).catch(() => setProducts([]))
    api.get('/categories').then(setCategories).catch(() => {})
  }, [])

  const filtered = useMemo(() => {
    if (!products) return null
    let list = [...products]
    if (activeCategory) list = list.filter((p) => p.categorySlug === activeCategory)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.categoryName || '').toLowerCase().includes(q)
      )
    }
    switch (sort) {
      case 'precio-asc':
        list.sort((a, b) => a.finalPrice - b.finalPrice)
        break
      case 'precio-desc':
        list.sort((a, b) => b.finalPrice - a.finalPrice)
        break
      case 'nombre':
        list.sort((a, b) => a.name.localeCompare(b.name))
        break
      default:
        list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.id - a.id)
    }
    return list
  }, [products, activeCategory, query, sort])

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const hasFilters = activeCategory || query.trim()

  return (
    <>
      <Seo
        title="Catálogo de Sneakers"
        description="Todos los sneakers originales de Steps CCS: Nike, Jordan, Adidas, New Balance y Puma. Streetwear, basket y running."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
        <h1 className="display text-5xl sm:text-7xl">
          El <span className="text-volt">catálogo</span>
        </h1>
        <p className="text-muted mt-3 max-w-lg">
          Todo original, todo disponible por WhatsApp. {products ? `${products.length} modelos en stock.` : ''}
        </p>

        {/* Barra de filtros */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por modelo o marca…"
              className="input pl-10"
              aria-label="Buscar productos"
            />
          </div>
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`btn-ghost sm:w-auto ${filtersOpen ? '!border-volt !text-volt' : ''}`}
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal size={16} /> Filtros
          </button>
        </div>

        {/* Categorías y orden */}
        <div className={`${filtersOpen ? 'block' : 'hidden sm:block'} mt-4 border border-line bg-surface p-4`}>
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
              <button
                onClick={() => setParam('categoria', '')}
                className={`h-9 px-4 border text-xs font-semibold uppercase tracking-wider transition-colors ${
                  !activeCategory ? 'border-volt text-volt' : 'border-line text-white/60 hover:border-white/40'
                }`}
              >
                Todas
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setParam('categoria', c.slug)}
                  className={`h-9 px-4 border text-xs font-semibold uppercase tracking-wider transition-colors ${
                    activeCategory === c.slug ? 'border-volt text-volt' : 'border-line text-white/60 hover:border-white/40'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2.5 text-xs text-muted">
              <span className="uppercase tracking-wider">Ordenar</span>
              <select
                value={sort}
                onChange={(e) => setParam('orden', e.target.value)}
                className="input !w-auto !py-2 text-white"
                aria-label="Ordenar productos"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id} className="bg-surface">
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {hasFilters && (
            <button
              onClick={() => {
                setQuery('')
                setParams({}, { replace: true })
              }}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-danger hover:underline"
            >
              <X size={13} /> Limpiar filtros
            </button>
          )}
        </div>

        {/* Grid */}
        {filtered === null ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mt-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-16 text-center py-16 border border-line bg-surface">
            <p className="font-display text-2xl uppercase">Sin resultados</p>
            <p className="text-muted text-sm mt-2">
              No encontramos modelos con esos filtros. Prueba otra búsqueda o
              {' '}
              <button onClick={() => { setQuery(''); setParams({}, { replace: true }) }} className="text-volt hover:underline">
                limpia los filtros
              </button>.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mt-8">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}

        {filtered && filtered.length > 0 && (
          <p className="text-center text-xs text-muted mt-10">
            {filtered.length} {filtered.length === 1 ? 'modelo' : 'modelos'} · Pedidos por WhatsApp · Precios en USD
          </p>
        )}
      </div>
    </>
  )
}
