import bcrypt from 'bcryptjs'
import { db } from './db.js'

console.log('→ Regenerando base de datos de desarrollo…')

db.exec(`
DELETE FROM sales;
DELETE FROM product_sizes;
DELETE FROM products;
DELETE FROM categories;
DELETE FROM users;
DELETE FROM sqlite_sequence;
`)

/* ------------------------------- admin ------------------------------- */

db.prepare('INSERT INTO users (username, password_hash, name) VALUES (?, ?, ?)').run(
  'admin',
  bcrypt.hashSync('stepsccs2026', 10),
  'Administrador'
)
console.log('✓ Usuario admin creado  (admin / stepsccs2026)')

/* ---------------------------- categorías ----------------------------- */

const cats = [
  ['Streetwear', 'streetwear', 'Para el día a día: clásicos, dunks y siluetas icónicas del street style.', 1],
  ['Basket', 'basket', 'La cancha en tus pies: Jordans y retro basketball de colección.', 2],
  ['Running', 'running', 'Máximo confort y rendimiento para correr o para todo el día.', 3]
]
const insertCat = db.prepare('INSERT INTO categories (name, slug, description, sort) VALUES (?, ?, ?, ?)')
for (const c of cats) insertCat.run(...c)
console.log(`✓ ${cats.length} categorías creadas`)

/* ----------------------------- productos ----------------------------- */

const img = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

const P = [
  {
    name: "Air Force 1 '07",
    brand: 'Nike',
    cat: 'streetwear',
    price: 120,
    discount: 0,
    featured: 1,
    description:
      "El clásico que nunca falla. Piel blanca, suela Air y un look que combina con todo. La silueta más icónica del streetwear.",
    images: [img('photo-1542291026-7eec264c27ff'), img('photo-1549298916-b41d501d3772'), img('photo-1595950653106-6c9ebd614d3a')],
    sizes: { '7': 2, '7.5': 1, '8': 3, '8.5': 4, '9': 5, '9.5': 2, '10': 4, '10.5': 1, '11': 3, '12': 2 }
  },
  {
    name: 'Air Jordan 1 Mid SE',
    brand: 'Jordan',
    cat: 'basket',
    price: 135,
    discount: 10,
    featured: 1,
    description:
      "La silueta que empezó todo, en versión mid. Cuero premium, colores que se hacen notar y la historia de MJ en cada costura.",
    images: [img('photo-1600269452121-4f2416e55c28'), img('photo-1597045566677-8cf032ed6634'), img('photo-1552346154-21d32810aba3')],
    sizes: { '7': 0, '7.5': 2, '8': 3, '8.5': 4, '9': 6, '9.5': 3, '10': 4, '10.5': 0, '11': 2, '12': 1 }
  },
  {
    name: '550',
    brand: 'New Balance',
    cat: 'streetwear',
    price: 110,
    discount: 0,
    featured: 1,
    description:
      "Retro basketball de los 80 reconvertido en esencial de calle. Comodidad, cuero y ese logo N que nunca pasa de moda.",
    images: [img('photo-1539185441755-769473a23570'), img('photo-1595950653106-6c9ebd614d3a'), img('photo-1543508282-6319a3e2621f')],
    sizes: { '7': 3, '7.5': 2, '8': 4, '8.5': 3, '9': 5, '9.5': 2, '10': 4, '10.5': 3, '11': 2, '12': 2 }
  },
  {
    name: 'Samba OG',
    brand: 'Adidas',
    cat: 'streetwear',
    price: 95,
    discount: 0,
    featured: 1,
    description:
      "El OG del fútbol que se volvió leyenda urbana. Cuero, ante y la franja que ha dominado la calle por décadas.",
    images: [img('photo-1608231387042-66d1773070a5'), img('photo-1512374382149-233c42b6a83b'), img('photo-1549298916-b41d501d3772')],
    sizes: { '7': 1, '7.5': 0, '8': 4, '8.5': 5, '9': 6, '9.5': 4, '10': 5, '10.5': 2, '11': 3, '12': 1 }
  },
  {
    name: 'Dunk Low Retro',
    brand: 'Nike',
    cat: 'streetwear',
    price: 115,
    discount: 5,
    featured: 0,
    description:
      "Nacido en la cancha, criado en la calle. Cuero de corte clásico con combinaciones de color imposibles de ignorar.",
    images: [img('photo-1491553895911-0055eca6402d'), img('photo-1606107557195-0e29a4b5b4aa'), img('photo-1595950653106-6c9ebd614d3a')],
    sizes: { '7': 2, '7.5': 3, '8': 2, '8.5': 4, '9': 5, '9.5': 3, '10': 2, '10.5': 1, '11': 2, '12': 0 }
  },
  {
    name: 'Air Jordan 4 Retro',
    brand: 'Jordan',
    cat: 'basket',
    price: 210,
    discount: 0,
    featured: 1,
    description:
      "Uno de los favoritos absolutos de MJ. Malla, overlays y una silueta que domina cualquier fit. Pieza de colección.",
    images: [img('photo-1600185365483-26d7a4cc7519'), img('photo-1600269452121-4f2416e55c28'), img('photo-1600185365926-3a2ce3cdb9eb')],
    sizes: { '7': 0, '7.5': 1, '8': 2, '8.5': 2, '9': 3, '9.5': 1, '10': 3, '10.5': 0, '11': 1, '12': 1 }
  },
  {
    name: 'Air Max 97',
    brand: 'Nike',
    cat: 'running',
    price: 160,
    discount: 0,
    featured: 0,
    description:
      "Diseño ondulado inspirado en los trenes bala japoneses. Air visible de largo completo y actitud en cada paso.",
    images: [img('photo-1543508282-6319a3e2621f'), img('photo-1560769629-975ec94e6a86'), img('photo-1549298916-b41d501d3772')],
    sizes: { '7': 2, '7.5': 2, '8': 3, '8.5': 4, '9': 4, '9.5': 3, '10': 3, '10.5': 2, '11': 2, '12': 1 }
  },
  {
    name: 'Ultraboost 5',
    brand: 'Adidas',
    cat: 'running',
    price: 150,
    discount: 15,
    featured: 1,
    description:
      "La amortiguación Boost más suave hasta la fecha. El zapato para correr que también querrás usar todos los días.",
    images: [img('photo-1605348532760-6753d2c43329'), img('photo-1608231387042-66d1773070a5'), img('photo-1560769629-975ec94e6a86')],
    sizes: { '7': 3, '7.5': 4, '8': 5, '8.5': 5, '9': 6, '9.5': 4, '10': 4, '10.5': 3, '11': 2, '12': 2 }
  },
  {
    name: 'Pegasus 41',
    brand: 'Nike',
    cat: 'running',
    price: 120,
    discount: 0,
    featured: 0,
    description:
      "El caballo de batalla del running. React foam, ajuste seguro y versatilidad para rodar diario o caminar la ciudad.",
    images: [img('photo-1562183241-b937e95585b6'), img('photo-1595950653106-6c9ebd614d3a'), img('photo-1606107557195-0e29a4b5b4aa')],
    sizes: { '7': 4, '7.5': 3, '8': 5, '8.5': 4, '9': 5, '9.5': 4, '10': 3, '10.5': 2, '11': 2, '12': 1 }
  },
  {
    name: 'Suede Classic',
    brand: 'Puma',
    cat: 'streetwear',
    price: 80,
    discount: 0,
    featured: 0,
    description:
      "Ante suave, silueta limpia y más de 50 años de historia. El básico que sube el nivel de cualquier outfit sin esfuerzo.",
    images: [img('photo-1606107557195-0e29a4b5b4aa'), img('photo-1543508282-6319a3e2621f'), img('photo-1539185441755-769473a23570')],
    sizes: { '7': 2, '7.5': 2, '8': 3, '8.5': 2, '9': 4, '9.5': 3, '10': 3, '10.5': 1, '11': 1, '12': 1 }
  },
  {
    name: '9060',
    brand: 'New Balance',
    cat: 'running',
    price: 140,
    discount: 0,
    featured: 0,
    description:
      "Estética Y2K con tecnología de hoy. Amortiguación gruesa ABZORB y un look que domina el streetwear actual.",
    images: [img('photo-1525966222134-fcfa99b8ae77'), img('photo-1595950653106-6c9ebd614d3a'), img('photo-1542291026-7eec264c27ff')],
    sizes: { '7': 1, '7.5': 2, '8': 3, '8.5': 3, '9': 4, '9.5': 2, '10': 3, '10.5': 2, '11': 1, '12': 0 }
  },
  {
    name: 'Forum Low',
    brand: 'Adidas',
    cat: 'streetwear',
    price: 100,
    discount: 0,
    featured: 0,
    description:
      "El ícono basketball de los 80 con ADN de calle. Piel estructurada, correa de velcro y puro carácter retro.",
    images: [img('photo-1512374382149-233c42b6a83b'), img('photo-1608231387042-66d1773070a5'), img('photo-1491553895911-0055eca6402d')],
    sizes: { '7': 2, '7.5': 1, '8': 3, '8.5': 4, '9': 4, '9.5': 3, '10': 2, '10.5': 2, '11': 1, '12': 1 }
  }
]

const catIds = {}
for (const r of db.prepare('SELECT id, slug FROM categories').all()) catIds[r.slug] = r.id

const insertProduct = db.prepare(
  `INSERT INTO products (name, slug, brand, category_id, price, discount, description, images, featured)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
)
const insertSize = db.prepare('INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)')

for (const p of P) {
  const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  const info = insertProduct.run(
    p.name, slug, p.brand, catIds[p.cat], p.price, p.discount, p.description,
    JSON.stringify(p.images), p.featured
  )
  for (const [size, stock] of Object.entries(p.sizes)) insertSize.run(info.lastInsertRowid, size, stock)
}
console.log(`✓ ${P.length} productos con tallas y stock creados`)

/* ------------------------------- ventas ------------------------------ */

const insertSale = db.prepare(
  'INSERT INTO sales (customer, phone, items, total, currency, status, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
)
insertSale.run(
  'Carlos Pérez', '584140000000',
  JSON.stringify([{ product: "Air Force 1 '07", size: '9', quantity: 1, price: 120 }]),
  120, 'USD', 'pagado', 'Retiro en tienda',
  "datetime('now', '-6 days')"
)
insertSale.run(
  'María González', '584120000000',
  JSON.stringify([
    { product: 'Samba OG', size: '8.5', quantity: 1, price: 95 },
    { product: 'Ultraboost 5', size: '9', quantity: 1, price: 127.5 }
  ]),
  222.5, 'USD', 'entregado', 'Envío a Maracay',
  "datetime('now', '-2 days')"
)
console.log('✓ 2 ventas de ejemplo creadas')

console.log('\nListo. Arranca con: npm run dev')
