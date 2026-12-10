const TOKEN_KEY = 'steps_token'

// URL base de la API. Por defecto usa el mismo dominio (/api).
// Para separar frontend (Vercel) de backend, define VITE_API_URL=https://tu-api.com
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY))

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  // El token se adjunta siempre que exista: los endpoints públicos lo ignoran
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && auth) {
      setToken(null)
      window.dispatchEvent(new CustomEvent('steps:unauthorized'))
    }
    throw new Error(data?.error || 'Error de servidor')
  }
  return data
}

export const api = {
  get: (p) => request(p),
  post: (p, body, auth = false) => request(p, { method: 'POST', body, auth }),
  put: (p, body) => request(p, { method: 'PUT', body, auth: true }),
  del: (p) => request(p, { method: 'DELETE', auth: true })
}

export async function uploadImage(file) {
  const form = new FormData()
  form.append('image', file)
  const token = getToken()
  const res = await fetch(`${API_BASE}/api/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error || 'Error al subir la imagen')
  return data.url
}
