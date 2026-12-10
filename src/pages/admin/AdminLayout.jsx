import { useState } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, Tags, Boxes, ReceiptText, LogOut, Menu, X, Store } from 'lucide-react'
import { useAuth } from '../../stores/auth'

const items = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/productos', label: 'Productos', icon: Package },
  { to: '/admin/categorias', label: 'Categorías', icon: Tags },
  { to: '/admin/inventario', label: 'Inventario', icon: Boxes },
  { to: '/admin/ventas', label: 'Ventas', icon: ReceiptText }
]

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const salir = () => {
    logout()
    navigate('/admin/login')
  }

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Navegación del panel">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors border-l-2 ${
              isActive
                ? 'border-volt bg-volt/10 text-volt font-semibold'
                : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
            }`
          }
        >
          <item.icon size={17} /> {item.label}
        </NavLink>
      ))}
      <Link
        to="/"
        className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors border-l-2 border-transparent"
      >
        <Store size={17} /> Ver tienda
      </Link>
      <button
        onClick={salir}
        className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/60 hover:text-danger transition-colors border-l-2 border-transparent text-left"
      >
        <LogOut size={17} /> Salir
      </button>
    </nav>
  )

  return (
    <div className="min-h-screen bg-bg">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 flex-col border-r border-line bg-surface">
        <div className="p-5 border-b border-line">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="w-7 h-7 bg-volt text-black font-display flex items-center justify-center text-base leading-none">
              S
            </span>
            <span className="font-display text-lg tracking-wide">STEPS</span>
            <span className="text-[10px] uppercase tracking-widest text-muted">· Admin</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-3">{nav}</div>
        <div className="p-4 border-t border-line text-xs text-muted truncate">
          Conectado como <span className="text-white/80 font-semibold">{user?.name || user?.username}</span>
        </div>
      </aside>

      {/* Header móvil */}
      <header className="lg:hidden sticky top-0 z-30 bg-bg/90 backdrop-blur border-b border-line px-4 py-3 flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2">
          <span className="w-6 h-6 bg-volt text-black font-display flex items-center justify-center text-sm leading-none">S</span>
          <span className="font-display text-base tracking-wide">STEPS · Admin</span>
        </Link>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 -m-1"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>
      {open && (
        <div className="lg:hidden fixed inset-0 z-20 bg-bg/95 p-4 pt-20" onClick={() => setOpen(false)}>
          {nav}
        </div>
      )}

      <main className="lg:ml-64 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
