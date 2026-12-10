import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'
import { fmtUSD } from '../lib/order'
import { waLink } from '../config'
import { useCart } from '../stores/cart'
import toast from 'react-hot-toast'

export default function ProductCard({ product, index = 0 }) {
  const [imgError, setImgError] = useState(false)
  const add = useCart((s) => s.add)
  const openDrawer = useCart((s) => s.openDrawer)
  const hasDiscount = product.discount > 0
  const image = product.images?.[0]
  const firstSizes = (product.sizes || []).slice(0, 3)
  const sizeCount = (product.sizes || []).length

  const quickAdd = (size) => {
    add(product, size, 1)
    openDrawer()
    toast.success(`${product.brand} ${product.name} (${size} US) al carrito`)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: (index % 8) * 0.05 }}
      className="group border border-line bg-surface hover:border-white/40 transition-colors duration-200"
    >
      <Link
        to={`/producto/${product.slug}`}
        className="block relative aspect-[4/4.4] overflow-hidden bg-surface-2"
      >
        {image && !imgError ? (
          <img
            src={image}
            alt={`${product.brand} ${product.name}`}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted gap-2">
            <ShoppingBag size={28} />
            <span className="font-display text-xl tracking-widest text-white/20">STEPS</span>
          </div>
        )}

        {product.outOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="font-display text-xl uppercase tracking-widest text-white/90">Agotado</span>
          </div>
        )}
        {hasDiscount && !product.outOfStock && (
          <span className="absolute top-3 left-3 bg-volt text-black text-xs font-extrabold px-2 py-1 uppercase tracking-wide">
            -{product.discount}%
          </span>
        )}
        {product.featured === 1 && !hasDiscount && !product.outOfStock && (
          <span className="absolute top-3 left-3 bg-white text-black text-xs font-extrabold px-2 py-1 uppercase tracking-wide">
            Destacado
          </span>
        )}
      </Link>

      <div className="p-4">
        <p className="text-[11px] uppercase tracking-widest text-muted">{product.brand}</p>
        <Link
          to={`/producto/${product.slug}`}
          className="block font-semibold text-[15px] leading-snug mt-0.5 hover:text-volt transition-colors"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2 mt-2">
          <span className="font-display text-xl text-volt tabular-nums">
            {fmtUSD(product.finalPrice)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted line-through tabular-nums">{fmtUSD(product.price)}</span>
          )}
        </div>

        {product.outOfStock ? (
          <span className="block mt-3 text-xs text-danger uppercase tracking-wider">Sin stock por ahora</span>
        ) : (
          <div className="mt-3">
            <p className="text-[11px] uppercase tracking-widest text-muted mb-1.5">
              {product.sizes.some((s) => s.stock > 0)
                ? 'Agregar rápido · talla'
                : 'Disponible por WhatsApp'}
            </p>
            {product.sizes.some((s) => s.stock > 0) ? (
              <div className="flex flex-wrap gap-1.5">
                {firstSizes.map((s) => (
                  <button
                    key={s.size}
                    disabled={s.stock === 0}
                    onClick={() => quickAdd(s.size)}
                    className={`h-8 min-w-9 px-1.5 border text-xs font-semibold transition-colors ${
                      s.stock === 0
                        ? 'border-line text-muted/30 line-through cursor-not-allowed'
                        : 'border-line hover:border-volt hover:text-volt'
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
                {sizeCount > 3 && (
                  <Link
                    to={`/producto/${product.slug}`}
                    className="h-8 px-2 flex items-center text-xs text-muted hover:text-volt transition-colors"
                  >
                    +{sizeCount - 3}
                  </Link>
                )}
              </div>
            ) : (
              <a
                href={waLink(`¡Hola Steps! 👟 Me interesa el ${product.brand} ${product.name}. ¿Disponible?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-volt hover:underline"
              >
                Consultar disponibilidad
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="border border-line bg-surface">
      <div className="aspect-[4/4.4] skeleton" />
      <div className="p-4 space-y-2.5">
        <div className="h-3 w-16 skeleton" />
        <div className="h-4 w-3/4 skeleton" />
        <div className="h-5 w-24 skeleton" />
      </div>
    </div>
  )
}
