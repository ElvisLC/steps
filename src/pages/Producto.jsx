import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Minus, Plus, ShoppingCart, MessageCircle, BadgeCheck, Truck, MapPin } from 'lucide-react'
import Seo from '../components/Seo'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { api } from '../lib/api'
import { fmtUSD, singleProductMessage } from '../lib/order'
import { waLink, BRAND } from '../config'
import { useCart } from '../stores/cart'
import toast from 'react-hot-toast'

export default function Producto() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)
  const [related, setRelated] = useState(null)
  const [imgIndex, setImgIndex] = useState(0)
  const [imgErrors, setImgErrors] = useState({})
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)

  const add = useCart((s) => s.add)
  const openDrawer = useCart((s) => s.openDrawer)

  useEffect(() => {
    setProduct(null)
    setError(null)
    setSize(null)
    setQty(1)
    setImgIndex(0)
    setImgErrors({})
    api
      .get(`/products/${slug}`)
      .then(async (p) => {
        setProduct(p)
        const all = await api.get(`/products?category=${p.categorySlug}`).catch(() => [])
        setRelated(all.filter((x) => x.id !== p.id).slice(0, 4))
      })
      .catch(() => setError('Este producto no existe o ya no está disponible.'))
  }, [slug])

  const selectedStock = useMemo(() => {
    if (!product || !size) return 0
    return product.sizes.find((s) => s.size === size)?.stock || 0
  }, [product, size])

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-24 pb-16 text-center">
        <h1 className="display text-4xl uppercase mb-4">Producto no encontrado</h1>
        <p className="text-muted mb-8">{error}</p>
        <Link to="/tienda" className="btn-volt">Ver catálogo</Link>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 grid lg:grid-cols-2 gap-10">
        <div>
          <div className="aspect-[4/4.4] skeleton" />
          <div className="flex gap-2 mt-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-20 h-20 skeleton" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-4 w-24 skeleton" />
          <div className="h-10 w-3/4 skeleton" />
          <div className="h-8 w-32 skeleton" />
          <div className="h-24 w-full skeleton" />
          <div className="h-12 w-full skeleton" />
        </div>
      </div>
    )
  }

  const images = product.images?.length ? product.images : [null]
  const mainImage = images[imgIndex]
  const availableSizes = product.sizes.filter((s) => s.stock > 0)
  const canAdd = size && selectedStock > 0
  const maxQty = Math.min(selectedStock || 1, 5)

  const buyNow = () => {
    if (!canAdd) return
    window.open(waLink(singleProductMessage(product, size, qty)), '_blank')
  }

  const addToCart = () => {
    if (!canAdd) return
    add(product, size, qty)
    openDrawer()
    toast.success(`${product.brand} ${product.name} (${size} US) al carrito`)
  }

  return (
    <>
      <Seo
        title={`${product.brand} ${product.name}`}
        description={product.description?.slice(0, 155) || `${product.brand} ${product.name} — sneakers 100% originales en Caracas.`}
        image={mainImage || undefined}
        url={`${window.location.origin}/producto/${product.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: `${product.brand} ${product.name}`,
          image: product.images,
          description: product.description,
          brand: { '@type': 'Brand', name: product.brand },
          offers: {
            '@type': 'Offer',
            priceCurrency: BRAND.currency,
            price: product.finalPrice,
            availability: product.outOfStock
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
            seller: { '@type': 'Organization', name: BRAND.fullName }
          }
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <nav className="text-xs text-muted mb-6" aria-label="Miga de pan">
          <Link to="/tienda" className="hover:text-volt transition-colors inline-flex items-center gap-1">
            <ChevronLeft size={14} /> Catálogo
          </Link>
          {product.categoryName && (
            <>
              <span className="mx-2">/</span>
              <Link to={`/tienda?categoria=${product.categorySlug}`} className="hover:text-volt transition-colors">
                {product.categoryName}
              </Link>
            </>
          )}
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-14">
          {/* Galería */}
          <div>
            <div className="aspect-[4/4.4] bg-surface-2 border border-line overflow-hidden">
              {mainImage && !imgErrors[imgIndex] ? (
                <motion.img
                  key={imgIndex}
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  src={mainImage}
                  alt={`${product.brand} ${product.name}`}
                  onError={() => setImgErrors((e) => ({ ...e, [imgIndex]: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="font-display text-3xl tracking-widest text-white/15">STEPS</span>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2.5 mt-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIndex(i)}
                    className={`w-20 h-20 border overflow-hidden transition-colors ${
                      i === imgIndex ? 'border-volt' : 'border-line hover:border-white/40'
                    }`}
                    aria-label={`Ver foto ${i + 1}`}
                  >
                    {img ? (
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="w-full h-full bg-surface-2 flex items-center justify-center font-display text-white/20">S</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-volt mb-2">{product.brand}</p>
            <h1 className="display text-4xl sm:text-6xl mb-4">{product.name}</h1>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl text-volt tabular-nums">{fmtUSD(product.finalPrice)}</span>
              {product.discount > 0 && (
                <>
                  <span className="text-muted line-through tabular-nums">{fmtUSD(product.price)}</span>
                  <span className="bg-volt text-black text-xs font-extrabold px-2 py-1 uppercase">-{product.discount}%</span>
                </>
              )}
            </div>

            <p className="text-white/75 mt-5 leading-relaxed">{product.description}</p>

            {/* Tallas */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-white/80">
                  Talla <span className="text-muted normal-case tracking-normal">(US)</span>
                </h2>
                {size && selectedStock > 0 && selectedStock <= 2 && (
                  <span className="text-xs text-amber-400">¡Solo quedan {selectedStock} en esta talla!</span>
                )}
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                {product.sizes.map((s) => {
                  const cls = s.stock === 0
                    ? 'size-chip size-chip-disabled'
                    : size === s.size
                      ? 'size-chip size-chip-selected'
                      : 'size-chip size-chip-available'
                  return (
                    <button
                      key={s.size}
                      disabled={s.stock === 0}
                      onClick={() => {
                        setSize(s.size)
                        setQty(1)
                      }}
                      className={cls}
                      aria-pressed={size === s.size}
                      title={s.stock === 0 ? 'Agotado' : `Stock: ${s.stock}`}
                    >
                      {s.size}
                    </button>
                  )
                })}
              </div>
              {!size && (
                <p className="text-xs text-muted mt-2.5">Selecciona una talla para continuar.</p>
              )}
              {size && selectedStock === 0 && (
                <p className="text-xs text-danger mt-2.5">Esta talla está agotada.</p>
              )}
            </div>

            {/* Cantidad */}
            {size && selectedStock > 0 && (
              <div className="mt-6">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-white/80 mb-3">Cantidad</h2>
                <div className="inline-flex items-center border border-line">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-3 hover:text-volt transition-colors"
                    aria-label="Restar una unidad"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="w-12 text-center font-semibold tabular-nums">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    className="p-3 hover:text-volt transition-colors"
                    aria-label="Sumar una unidad"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="mt-8 space-y-3">
              <button onClick={buyNow} disabled={!canAdd} className="btn-volt w-full">
                <MessageCircle size={17} />
                {canAdd
                  ? `Comprar por WhatsApp — ${fmtUSD(product.finalPrice * qty)}`
                  : product.outOfStock
                    ? 'Agotado por ahora'
                    : 'Selecciona una talla'}
              </button>
              <button onClick={addToCart} disabled={!canAdd} className="btn-ghost w-full">
                <ShoppingCart size={17} /> Añadir al carrito
              </button>
            </div>

            {/* Trust */}
            <ul className="mt-8 border-t border-line pt-6 space-y-3 text-sm text-white/70">
              <li className="flex gap-2.5"><BadgeCheck size={17} className="text-volt shrink-0" /> Mercancía 100% original</li>
              <li className="flex gap-2.5"><Truck size={17} className="text-volt shrink-0" /> Envíos a nivel nacional — costo por WhatsApp</li>
              <li className="flex gap-2.5"><MapPin size={17} className="text-volt shrink-0" /> Retiro en {BRAND.location}</li>
            </ul>
          </div>
        </div>

        {/* Relacionados */}
        {related && related.length > 0 && (
          <section className="mt-20">
            <h2 className="display text-3xl sm:text-4xl mb-6">
              También te puede <span className="text-volt">interesar</span>
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
