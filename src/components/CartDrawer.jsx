import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2 } from 'lucide-react'
import { useCart } from '../stores/cart'
import { fmtUSD, buildOrderMessage } from '../lib/order'
import { waLink, BUY_CONDITIONS } from '../config'
import toast from 'react-hot-toast'

export function OrderModal({ items, onClose }) {
  const [accepted, setAccepted] = useState(false)
  const clear = useCart((s) => s.clear)

  const send = () => {
    window.open(waLink(buildOrderMessage(items)), '_blank')
    clear()
    onClose()
    toast.success('Pedido enviado a WhatsApp')
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Condiciones de compra"
        className="bg-surface border border-line w-full max-w-lg p-6 sm:p-8"
      >
        <div className="flex justify-between items-start gap-4 mb-5">
          <div>
            <h3 className="font-display text-2xl uppercase">Antes de finalizar</h3>
            <p className="text-sm text-muted mt-1">Lee nuestras condiciones de compra.</p>
          </div>
          <button onClick={onClose} className="p-2 -m-2 text-muted hover:text-white" aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        <ul className="space-y-3 text-sm text-white/80">
          {BUY_CONDITIONS.map((c, i) => (
            <li key={i} className="flex gap-2.5">
              <CheckCircle2 size={17} className="text-volt shrink-0 mt-0.5" />
              <span>{c}</span>
            </li>
          ))}
        </ul>

        <label className="flex items-start gap-3 mt-6 text-sm text-white/70 cursor-pointer">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#d4ff3f]"
          />
          <span>Entiendo las condiciones y quiero enviar mi pedido por WhatsApp.</span>
        </label>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button onClick={send} disabled={!accepted} className="btn-volt flex-1">
            Aceptar y enviar pedido
          </button>
          <button onClick={onClose} className="btn-ghost sm:w-auto">
            Cancelar
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function CartDrawer() {
  const { items, drawerOpen, closeDrawer, setQty, remove, subtotal, count } = useCart()
  const [showConditions, setShowConditions] = useState(false)

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  return (
    <>
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60"
              onClick={closeDrawer}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-surface border-l border-line flex flex-col"
              aria-label="Carrito de compras"
            >
              <div className="flex items-center justify-between p-5 border-b border-line">
                <h2 className="font-display text-2xl uppercase flex items-center gap-2.5">
                  Tu carrito
                  {count() > 0 && (
                    <span className="bg-volt text-black text-xs font-sans font-bold px-2 py-0.5">
                      {count()} {count() === 1 ? 'par' : 'pares'}
                    </span>
                  )}
                </h2>
                <button onClick={closeDrawer} className="p-2 -m-2 text-muted hover:text-white" aria-label="Cerrar carrito">
                  <X size={22} />
                </button>
              </div>

              {items.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
                  <ShoppingBag size={44} className="text-muted/40" />
                  <div>
                    <h3 className="font-display text-xl uppercase mb-1">Carrito vacío</h3>
                    <p className="text-sm text-muted">Encuentra tu próximo par en el catálogo.</p>
                  </div>
                  <Link to="/tienda" onClick={closeDrawer} className="btn-volt">
                    Ver catálogo
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {items.map((item) => (
                      <div key={`${item.id}-${item.size}`} className="flex gap-3.5 border border-line bg-bg p-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-20 h-20 object-cover shrink-0"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-20 h-20 bg-surface-2 shrink-0 flex items-center justify-center">
                            <ShoppingBag size={20} className="text-muted/50" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/producto/${item.slug}`}
                            onClick={closeDrawer}
                            className="text-sm font-semibold hover:text-volt transition-colors line-clamp-2"
                          >
                            {item.name}
                          </Link>
                          {item.size && <p className="text-xs text-muted mt-1">Talla: {item.size} US</p>}
                          <div className="flex items-center justify-between mt-2.5">
                            <div className="flex items-center border border-line">
                              <button
                                onClick={() => setQty(item.id, item.size, item.quantity - 1)}
                                className="p-1.5 hover:text-volt transition-colors"
                                aria-label="Restar una unidad"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
                              <button
                                onClick={() => setQty(item.id, item.size, item.quantity + 1)}
                                className="p-1.5 hover:text-volt transition-colors"
                                aria-label="Sumar una unidad"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            <span className="text-sm font-bold text-volt tabular-nums">{fmtUSD(item.price * item.quantity)}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => remove(item.id, item.size)}
                          className="self-start p-1.5 text-muted hover:text-danger transition-colors"
                          aria-label={`Eliminar ${item.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-line p-5 space-y-4">
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm text-muted">Total</span>
                      <span className="font-display text-2xl text-volt tabular-nums">{fmtUSD(subtotal())}</span>
                    </div>
                    <button onClick={() => setShowConditions(true)} className="btn-volt w-full">
                      Pedir por WhatsApp
                    </button>
                    <Link to="/carrito" onClick={closeDrawer} className="btn-ghost w-full">
                      Ver carrito completo
                    </Link>
                  </div>
                </>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showConditions && <OrderModal items={items} onClose={() => setShowConditions(false)} />}
      </AnimatePresence>
    </>
  )
}
