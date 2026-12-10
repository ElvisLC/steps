import express from 'express'
import cors from 'cors'
import multer from 'multer'
import path from 'node:path'
import { mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import { db, slugify, shapeProduct, getSizesFor, getProductWithSizes, getProductBySlug } from './db.js'
import { requireAuth, signToken } from './auth.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.join(__dirname, 'uploads')
mkdirSync(uploadsDir, { recursive: true })

const app = express()
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(uploadsDir))

const PORT = process.env.PORT || 3001

/* ------------------------------- uploads ------------------------------ */

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_req, file, cb) => {
    const ext = (path.extname(file.originalname) || '.jpg').toLowerCase().slice(0, 6)
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`)
  }
})
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    cb(null, /^image\/(jpeg|png|webp|avif|gif)$/.test(file.mimetype))
  }
})

app.post('/api/upload', requireAuth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Imagen no válida' })
  res.json({ url: `/uploads/${req.file.filename}` })
})

/* -------------------------------- auth -------------------------------- */

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {}
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(String(username || ''))
  if (!user || !bcrypt.compareSync(String(password || ''), user.password_hash)) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' })
  }
  res.json({
    token: signToken(user),
    user: { id: user.id, username: user.username, name: user.name }
  })
})

app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: req.user }))

/* ----------------------------- categorías ----------------------------- */

app.get('/api/categories', (_req, res) => {
  res.json(db.prepare('SELECT * FROM categories ORDER BY sort, name').all())
})

app.post('/api/categories', requireAuth, (req, res) => {
  const { name, slug, description = '', image = '' } = req.body || {}
  if (!name) return res.status(400).json({ error: 'El nombre es obligatorio' })
  const s = slugify(slug || name)
  if (db.prepare('SELECT id FROM categories WHERE slug = ?').get(s)) {
    return res.status(400).json({ error: 'Ya existe una categoría con ese slug' })
  }
  const info = db
    .prepare('INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)')
    .run(name.trim(), s, description, image)
  res.status(201).json({ id: Number(info.lastInsertRowid) })
})

app.put('/api/categories/:id', requireAuth, (req, res) => {
  const { name, description = '', image = '', sort = 0 } = req.body || {}
  if (!name) return res.status(400).json({ error: 'El nombre es obligatorio' })
  db.prepare('UPDATE categories SET name = ?, description = ?, image = ?, sort = ? WHERE id = ?').run(
    name.trim(), description, image, Number(sort) || 0, Number(req.params.id)
  )
  res.json({ ok: true })
})

app.delete('/api/categories/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

/* ------------------------------ productos ----------------------------- */

const LIST_SELECT = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p LEFT JOIN categories c ON c.id = p.category_id
`

app.get('/api/products', (req, res) => {
  const { q, category, featured, all } = req.query
  const where = []
  const params = []
  if (!all || !req.headers.authorization) where.push('p.active = 1')
  if (q) { where.push('(p.name LIKE ? OR p.brand LIKE ?)'); params.push(`%${q}%`, `%${q}%`) }
  if (category) { where.push('c.slug = ?'); params.push(category) }
  if (featured === '1') where.push('p.featured = 1')
  const sql = `${LIST_SELECT}${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY p.featured DESC, p.created_at DESC, p.id DESC`
  const rows = db.prepare(sql).all(...params)
  res.json(rows.map((r) => shapeProduct(r, getSizesFor(r.id))))
})

app.get('/api/products/:slug', (req, res) => {
  const p = getProductBySlug(req.params.slug)
  if (!p || !p.active) return res.status(404).json({ error: 'Producto no encontrado' })
  res.json(p)
})

function validateProduct(body) {
  const { name, brand = '', price, discount = 0, description = '', images = [], categoryId = null, featured = false, active = true, sizes = [] } = body || {}
  if (!name || price == null) return { error: 'Nombre y precio son obligatorios' }
  if (!Array.isArray(sizes) || sizes.some((s) => !s || !String(s.size).trim() || Number(s.stock) < 0)) {
    return { error: 'Las tallas deben tener tamaño y stock válidos' }
  }
  return {
    data: {
      name: name.trim(), brand, price: Number(price), discount: Math.min(100, Math.max(0, Number(discount) || 0)),
      description, images: Array.isArray(images) ? images.filter(Boolean) : [],
      categoryId: categoryId ? Number(categoryId) : null, featured: featured ? 1 : 0, active: active ? 1 : 0,
      sizes: sizes.map((s) => ({ size: String(s.size).trim(), stock: Math.max(0, Math.floor(Number(s.stock) || 0)) }))
    }
  }
}

app.post('/api/products', requireAuth, (req, res) => {
  const v = validateProduct(req.body)
  if (v.error) return res.status(400).json({ error: v.error })
  const { data } = v
  const slug = slugify(req.body.slug || data.name)
  if (db.prepare('SELECT id FROM products WHERE slug = ?').get(slug)) {
    return res.status(400).json({ error: 'Ya existe un producto con ese slug' })
  }
  db.exec('BEGIN')
  try {
    const info = db
      .prepare(
        `INSERT INTO products (name, slug, brand, category_id, price, discount, description, images, featured, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(data.name, slug, data.brand, data.categoryId, data.price, data.discount, data.description,
        JSON.stringify(data.images), data.featured, data.active)
    const id = Number(info.lastInsertRowid)
    const stmt = db.prepare('INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)')
    for (const s of data.sizes) stmt.run(id, s.size, s.stock)
    db.exec('COMMIT')
    res.status(201).json(getProductWithSizes(id))
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
})

app.put('/api/products/:id', requireAuth, (req, res) => {
  const v = validateProduct(req.body)
  if (v.error) return res.status(400).json({ error: v.error })
  const { data } = v
  const id = Number(req.params.id)
  if (!db.prepare('SELECT id FROM products WHERE id = ?').get(id)) {
    return res.status(404).json({ error: 'Producto no encontrado' })
  }
  db.exec('BEGIN')
  try {
    db.prepare(
      `UPDATE products SET name = ?, brand = ?, category_id = ?, price = ?, discount = ?,
       description = ?, images = ?, featured = ?, active = ? WHERE id = ?`
    ).run(data.name, data.brand, data.categoryId, data.price, data.discount, data.description,
      JSON.stringify(data.images), data.featured, data.active, id)
    db.prepare('DELETE FROM product_sizes WHERE product_id = ?').run(id)
    const stmt = db.prepare('INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)')
    for (const s of data.sizes) stmt.run(id, s.size, s.stock)
    db.exec('COMMIT')
    res.json(getProductWithSizes(id))
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
})

app.delete('/api/products/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

/* ------------------------------ inventario ---------------------------- */

app.get('/api/inventory', requireAuth, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT ps.id, ps.product_id, ps.size, ps.stock, p.name, p.slug, p.brand, p.active, p.images
       FROM product_sizes ps JOIN products p ON p.id = ps.product_id
       ORDER BY p.name, CAST(ps.size AS REAL), ps.size`
    )
    .all()
  res.json(rows.map((r) => ({ ...r, image: (JSON.parse(r.images || '[]')[0]) || null })))
})

app.post('/api/inventory/adjust', requireAuth, (req, res) => {
  const { productId, size, delta } = req.body || {}
  const row = db
    .prepare('SELECT id, stock FROM product_sizes WHERE product_id = ? AND size = ?')
    .get(Number(productId), String(size ?? ''))
  if (!row) return res.status(404).json({ error: 'Talla no encontrada' })
  const stock = Math.max(0, row.stock + Math.floor(Number(delta) || 0))
  db.prepare('UPDATE product_sizes SET stock = ? WHERE id = ?').run(stock, row.id)
  res.json({ stock })
})

/* -------------------------------- ventas ------------------------------ */

app.get('/api/sales', requireAuth, (req, res) => {
  const { from, to, q, status } = req.query
  const where = []
  const params = []
  if (from) { where.push('date(s.created_at) >= date(?)'); params.push(from) }
  if (to) { where.push('date(s.created_at) <= date(?)'); params.push(to) }
  if (q) { where.push('(s.customer LIKE ? OR s.phone LIKE ?)'); params.push(`%${q}%`, `%${q}%`) }
  if (status) { where.push('s.status = ?'); params.push(status) }
  const sql = `SELECT s.* FROM sales s${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY s.created_at DESC, s.id DESC LIMIT 500`
  res.json(
    db.prepare(sql).all(...params).map((r) => ({
      id: r.id, customer: r.customer, phone: r.phone, items: JSON.parse(r.items || '[]'),
      total: r.total, currency: r.currency, status: r.status, note: r.note, createdAt: r.created_at
    }))
  )
})

app.post('/api/sales', requireAuth, (req, res) => {
  const { customer = '', phone = '', items = [], total, currency = 'USD', status = 'pendiente', note = '' } = req.body || {}
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'La venta necesita al menos un producto' })
  }
  const saleTotal = total != null ? Number(total) : items.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 0), 0)
  db.exec('BEGIN')
  try {
    const check = db.prepare('SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?')
    const dec = db.prepare('UPDATE product_sizes SET stock = MAX(0, stock - ?) WHERE product_id = ? AND size = ?')
    for (const item of items) {
      const row = check.get(Number(item.productId), String(item.size))
      if (!row) { db.exec('ROLLBACK'); return res.status(400).json({ error: `Talla ${item.size} no existe para este producto` }) }
      if (row.stock < Number(item.quantity)) {
        db.exec('ROLLBACK')
        return res.status(400).json({ error: `Stock insuficiente en talla ${item.size} (quedan ${row.stock})` })
      }
      dec.run(Number(item.quantity), Number(item.productId), String(item.size))
    }
    const info = db
      .prepare('INSERT INTO sales (customer, phone, items, total, currency, status, note) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(customer, phone, JSON.stringify(items), saleTotal, currency, status, note)
    db.exec('COMMIT')
    res.status(201).json({ id: Number(info.lastInsertRowid) })
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
})

app.delete('/api/sales/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM sales WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

/* -------------------------------- stats ------------------------------- */

app.get('/api/stats', requireAuth, (_req, res) => {
  const products = db.prepare('SELECT COUNT(*) AS c FROM products WHERE active = 1').get().c
  const stock = db.prepare('SELECT COALESCE(SUM(stock), 0) AS s FROM product_sizes').get().s
  const month = db
    .prepare(
      `SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue
       FROM sales WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')`
    )
    .get()
  const lowStock = db
    .prepare(
      `SELECT p.name, p.slug, ps.size, ps.stock, p.images FROM product_sizes ps
       JOIN products p ON p.id = ps.product_id
       WHERE p.active = 1 AND ps.stock <= 2 ORDER BY ps.stock, p.name LIMIT 10`
    )
    .all()
    .map((r) => ({ ...r, image: JSON.parse(r.images || '[]')[0] || null }))
  res.json({
    products, stock, salesMonth: month.count, revenueMonth: month.revenue, lowStock,
    categories: db.prepare('SELECT COUNT(*) AS c FROM categories').get().c
  })
})

/* --------------------------- 404 / errores ---------------------------- */

app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }))

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Error interno del servidor' })
})

/* ------------------- servir el build de producción -------------------- */

const distDir = path.join(__dirname, '..', 'dist')
if (existsSync(distDir)) {
  app.use(express.static(distDir))
  // Express 5: wildcard con nombre para servir el SPA en producción
  app.get('*splat', (_req, res) => res.sendFile(path.join(distDir, 'index.html')))
}

app.listen(PORT, () => console.log(`✓ API Steps CCS en http://localhost:${PORT}`))
