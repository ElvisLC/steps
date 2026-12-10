import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ShoppingCart, Menu, X, Instagram } from 'lucide-react'
import { BRAND, waLink } from '../config'
import { useCart } from '../stores/cart'
import CartDrawer from './CartDrawer'
import WhatsAppFloat from './WhatsAppFloat'

const navItems = [
  { to: '/', label: 'Inicio' },
  { to: '/tienda', label: 'Tienda' },
  { to: '/sobre-nosotros', label: 'Nosotros' }
]

function Navbar() {
  const [open, setOpen] = useState(false)
  const count = useCart((s) => s.items.reduce((a, i) => a + i.quantity, 0))
  const openDrawer = useCart((s) => s.openDrawer)

  return (
    <header className="sticky top-0 z-40 bg-bg/85 backdrop-blur-md border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 group" aria-label="Steps CCS — inicio">
          <span className="w-8 h-8 bg-volt text-black font-display flex items-center justify-center text-lg leading-none">
            S
          </span>
          <span className="font-display text-2xl tracking-wide leading-none">STEPS</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Principal">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm uppercase tracking-widest transition-colors ${
                  isActive ? 'text-volt' : 'text-white/70 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <a
            href={BRAND.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/70 hover:text-white transition-colors"
            aria-label="Instagram de Steps CCS"
          >
            <Instagram size={18} />
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={openDrawer}
            className="relative p-2.5 -m-1 text-white/80 hover:text-white transition-colors"
            aria-label={`Abrir carrito (${count} artículos)`}
          >
            <ShoppingCart size={22} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-volt text-black text-[11px] font-bold flex items-center justify-center">
                {count}
              </span>
            )}
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2.5 -m-1 text-white/80 hover:text-white"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-line bg-bg" aria-label="Menú móvil">
          <div className="px-4 py-3 flex flex-col">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `py-3 text-sm uppercase tracking-widest border-b border-line last:border-0 ${
                    isActive ? 'text-volt' : 'text-white/80'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <a
              href={BRAND.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 text-sm uppercase tracking-widest text-white/80 flex items-center gap-2"
            >
              <Instagram size={16} /> Instagram
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="border-t border-line bg-surface/40 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="w-7 h-7 bg-volt text-black font-display flex items-center justify-center text-base leading-none">
              S
            </span>
            <span className="font-display text-xl tracking-wide">STEPS</span>
          </div>
          <p className="text-sm text-muted max-w-xs">
            {BRAND.tagline}. Mercancía 100% original. Compra directo y paga seguro.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-4">Tienda</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/tienda" className="text-white/70 hover:text-volt transition-colors">Ver todo el catálogo</Link></li>
            <li><Link to="/sobre-nosotros" className="text-white/70 hover:text-volt transition-colors">Sobre nosotros</Link></li>
            <li><Link to="/carrito" className="text-white/70 hover:text-volt transition-colors">Mi carrito</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-4">Contacto</h3>
          <ul className="space-y-2.5 text-sm text-white/70">
            <li>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="hover:text-volt transition-colors">
                Pedir por WhatsApp
              </a>
            </li>
            <li>
              <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-volt transition-colors">
                {BRAND.instagramHandle}
              </a>
            </li>
            <li className="text-muted">{BRAND.location}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row justify-between gap-2 text-xs text-muted">
          <span>© {new Date().getFullYear()} {BRAND.fullName}. Todos los derechos reservados.</span>
          <Link to="/admin" className="hover:text-white/60 transition-colors">Admin</Link>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloat />
    </div>
  )
}
