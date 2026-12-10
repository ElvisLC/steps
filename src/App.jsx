import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { getToken } from './lib/api'
import Layout from './components/Layout'
import Home from './pages/Home'
import Tienda from './pages/Tienda'
import Producto from './pages/Producto'
import Carrito from './pages/Carrito'
import SobreNosotros from './pages/SobreNosotros'
import NotFound from './pages/NotFound'

// Admin en chunk separado: no pesa en la tienda pública
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const Login = lazy(() => import('./pages/admin/Login'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Productos = lazy(() => import('./pages/admin/Productos'))
const ProductoForm = lazy(() => import('./pages/admin/ProductoForm'))
const Categorias = lazy(() => import('./pages/admin/Categorias'))
const Inventario = lazy(() => import('./pages/admin/Inventario'))
const Ventas = lazy(() => import('./pages/admin/Ventas'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function RequireAdmin({ children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    const onUnauthorized = () => navigate('/admin/login', { replace: true })
    window.addEventListener('steps:unauthorized', onUnauthorized)
    return () => window.removeEventListener('steps:unauthorized', onUnauthorized)
  }, [navigate])
  if (!getToken()) return <Navigate to="/admin/login" state={{ from: pathname }} replace />
  return children
}

function AdminLoading() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <p className="font-display text-2xl uppercase tracking-widest text-white/40 animate-pulse">
        STEPS · Admin
      </p>
    </div>
  )
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Tienda pública */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/tienda" element={<Tienda />} />
          <Route path="/producto/:slug" element={<Producto />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/sobre-nosotros" element={<SobreNosotros />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin */}
        <Route path="/admin/login" element={<Suspense fallback={null}><Login /></Suspense>} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <Suspense fallback={<AdminLoading />}>
                <AdminLayout />
              </Suspense>
            </RequireAdmin>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="productos" element={<Productos />} />
          <Route path="productos/nuevo" element={<ProductoForm />} />
          <Route path="productos/:id/editar" element={<ProductoForm />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="inventario" element={<Inventario />} />
          <Route path="ventas" element={<Ventas />} />
        </Route>
      </Routes>
    </>
  )
}
