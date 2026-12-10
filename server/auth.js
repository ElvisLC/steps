import jwt from 'jsonwebtoken'
import { db } from './db.js'

export const JWT_SECRET = process.env.JWT_SECRET || 'steps-ccs-dev-secret-cambiar-en-produccion'

export function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' })
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'No autenticado' })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = db
      .prepare('SELECT id, username, name FROM users WHERE id = ?')
      .get(payload.id)
    if (!user) return res.status(401).json({ error: 'Usuario no encontrado' })
    req.user = user
    next()
  } catch {
    res.status(401).json({ error: 'Sesión expirada, inicia sesión de nuevo' })
  }
}
