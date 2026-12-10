# STEPS CCS — Tienda de Sneakers 🏀

Tienda online para **Steps CCS** (instagram.com/steps.ccs): sneakers originales en Caracas
(streetwear · basket · running) con compra **directa por WhatsApp** y panel de administración completo.

Inspirada en la arquitectura de kym.lat: React + Vite SPA, carrito persistente, pedido
formateado por WhatsApp, admin con inventario por talla.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS v4 + react-router + framer-motion + zustand |
| Backend | Node.js + Express 5 (API REST) |
| Base de datos | SQLite nativo (`node:sqlite`, sin dependencias nativas) |
| Auth admin | JWT + bcrypt |
| Imágenes | Subida local a `server/uploads/` + URLs externas |

## Arranque rápido

```bash
npm install
npm run seed        # crea la BD con 12 productos, 3 categorías y el usuario admin
npm run dev         # frontend en http://localhost:5173 + API en http://localhost:3001
```

## Acceso al admin

- URL: http://localhost:5173/admin
- Usuario: `admin`
- Contraseña: `stepsccs2026` ← **cámbiala** en producción (regenera el hash en `server/seed.js` o crea tu propio usuario).

## Configuración importante (antes de publicar)

1. **Número de WhatsApp**: editar `src/config.js` → `BRAND.whatsapp` (solo dígitos, sin `+`).
2. **Políticas de compra**: `BUY_CONDITIONS` en `src/config.js`.
3. **SEO / título**: `index.html` y componente `Seo.jsx`.
4. **JWT secret**: variable de entorno `JWT_SECRET` en producción.
5. **Fotos**: los productos del seed usan fotos de Unsplash de ejemplo; súbelas reales
   desde *Admin → Productos*.

## Estructura

```
src/
  config.js              → marca, WhatsApp, políticas
  lib/api.js             → cliente API + subida de imágenes
  lib/order.js           → mensajes formateados de WhatsApp (saludo según hora Caracas)
  stores/                → carrito (persist) y sesión admin
  components/            → Layout, Navbar, ProductCard, CartDrawer, WhatsAppFloat, Seo
  pages/                 → tienda pública
  pages/admin/           → dashboard, productos, categorías, inventario, ventas
server/
  index.js               → API Express (rutas, uploads, ventas con descuento de stock)
  db.js                  → esquema SQLite + helpers
  seed.js                → datos de ejemplo (re-ejecutable, borra y regenera)
```

## Flujo de compra

1. El cliente elige modelo y **talla** (stock validado por talla).
2. «Comprar por WhatsApp» (producto directo) o carrito → modal de condiciones.
3. Se abre `wa.me/<número>?text=<pedido formateado>`:

```
¡Hola Steps! 👟 Buenos días, quiero hacer este pedido:

- Nike Air Force 1 '07 — Talla: 9.5 US × 1 — $120.00

Total: $120.00 (1 par)

Nombre:
Zona de entrega o retiro:
```

## Producción

```bash
npm run build       # genera dist/
npm start           # sirve la API + dist/ en http://localhost:3001
```

Desplegar: sube la carpeta completa a Node hosting (o separa frontend en Vercel/Netlify
apuntando `/api` a la URL del servidor).
