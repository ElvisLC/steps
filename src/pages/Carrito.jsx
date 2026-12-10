import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, Trash2, ArrowRight, ShieldCheck, Truck, MessageCircle } from 'lucide-react'
import Seo from '../components/Seo'
import { OrderModal } from '../components/CartDrawer'
import { useCart } from '../stores/cart'
import { fmtUSD } from '../lib/order'

export default function Carrito() {
  const { items, setQty, remove, clear, subtotal, count } = useCart()
  const [showConditions, setShowConditions] = useState(false)

  if (items.length === 0) {
    return (
      <>
        <Seo title="Carrito" />
        <div className="max-w-md mx-auto px-4 pt-24 pb-16 text-center">
          <p className="font-display text-4xl uppercase mb-3">Tu carrito está vacío</p>
          <p className="text-muted mb-8">Encuentra tu próximo par en el catálogo.</p>
          <Link to="/tienda" className="btn-volt">
            Ver catálogo <ArrowRight size={16} />
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <Seo title="Carrito" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h1 className="display text-4xl sm:text-6xl">
            Tu <span className="text-volt">carrito</span>
          </h1>
          <button
            onClick={clear}
            className="text-xs text-danger hover:underline uppercase tracking-widest inline-flex items-center gap-1.5"
          >
            <Trash2 size={13} /> Vaciar
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.div
                  key={`${item.id}-${item.size}`}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="flex gap-4 border border-line bg-surface p-4"
                >
                  <Link
                    to={`/producto/${item.slug}`}
                    className="w-24 h-24 sm:w-28 sm:h-28 bg-surface-2 border border-line overflow-hidden shrink-0"
                  >
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <span className="w-full h-full flex items-center justify-center font-display text-white/20">S</span>
                    )}
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/producto/${item.slug}`}
                          className="font-semibold leading-snug hover:text-volt transition-colors line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        {item.size && <p className="text-xs text-muted mt-1">Talla: {item.size} US</p>}
                        <p className="text-xs text-muted mt-0.5">{fmtUSD(item.price)} c/u</p>
                      </div>
                      <button
                        onClick={() => remove(item.id, item.size)}
                        className="p-2 -m-1 text-muted hover:text-danger transition-colors"
                        aria-label={`Eliminar ${item.name}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-auto pt-3">
                      <div className="inline-flex items-center border border-line">
                        <button
                          onClick={() => setQty(item.id, item.size, item.quantity - 1)}
                          className="p-2.5 hover:text-volt transition-colors"
                          aria-label="Restar una unidad"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-10 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => setQty(item.id, item.size, item.quantity + 1)}
                          className="p-2.5 hover:text-volt transition-colors"
                          aria-label="Sumar una unidad"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="font-display text-xl text-volt tabular-nums">
                        {fmtUSD(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <Link
              to="/tienda"
              className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-volt transition-colors pt-2"
            >
              <ArrowRight size={15} className="rotate-180" /> Seguir comprando
            </Link>
          </div>

          {/* Resumen */}
          <div>
            <div className="border border-line bg-surface p-6 lg:sticky lg:top-24">
              <h2 className="font-display text-2xl uppercase mb-5">Resumen del pedido</h2>
              <div className="space-y-3 text-sm pb-5 border-b border-line">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal ({count()} {count() === 1 ? 'par' : 'pares'})</span>
                  <span className="tabular-nums">{fmtUSD(subtotal())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Envío</span>
                  <span className="text-muted">Calculado por WhatsApp</span>
                </div>
              </div>
              <div className="flex justify-between items-baseline py-5 border-b border-line">
                <span className="font-semibold">Total</span>
                <span className="font-display text-3xl text-volt tabular-nums">{fmtUSD(subtotal())}</span>
              </div>

              <button onClick={() => setShowConditions(true)} className="btn-volt w-full mt-6">
                <MessageCircle size={17} /> Enviar pedido por WhatsApp
              </button>

              <ul className="mt-6 pt-5 border-t border-line space-y-2.5 text-xs text-muted">
                <li className="flex gap-2"><ShieldCheck size={15} className="text-volt shrink-0" /> Pago coordinado de forma segura</li>
                <li className="flex gap-2"><Truck size={15} className="text-volt shrink-0" /> Envíos a toda Venezuela</li>
                <li className="flex gap-2"><MessageCircle size={15} className="text-volt shrink-0" /> Atención directa por WhatsApp</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showConditions && <OrderModal items={items} onClose={() => setShowConditions(false)} />}
      </AnimatePresence>
    </>
  )
}
