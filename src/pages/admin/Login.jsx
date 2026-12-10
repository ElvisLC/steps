import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../stores/auth'
import toast from 'react-hot-toast'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const login = useAuth((s) => s.login)
  const navigate = useNavigate()
  const location = useLocation()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username.trim(), password)
      toast.success('Sesión iniciada')
      navigate(location.state?.from || '/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="w-9 h-9 bg-volt text-black font-display flex items-center justify-center text-xl leading-none">S</span>
            <span className="font-display text-2xl tracking-wide">STEPS</span>
          </Link>
          <p className="text-xs uppercase tracking-[0.3em] text-muted mt-2">Panel de administración</p>
        </div>

        <form onSubmit={submit} className="border border-line bg-surface p-6 space-y-4">
          <div>
            <label htmlFor="username" className="label">Usuario</label>
            <input
              id="username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="label">Contraseña</label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p className="text-sm text-danger" role="alert">{error}</p>
          )}

          <button type="submit" disabled={loading} className="btn-volt w-full">
            {loading ? 'Entrando…' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="text-center text-xs text-muted mt-6">
          <Link to="/" className="hover:text-volt transition-colors">← Volver a la tienda</Link>
        </p>
      </div>
    </div>
  )
}
