import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Carrito persistente (localStorage) igual que el patrón de referencia.
 * Un item = producto + talla. Mismo producto en otra talla = línea aparte.
 */
export const useCart = create(
  persist(
    (set, get) => ({
      items: [],
      drawerOpen: false,

      add(product, size, quantity = 1) {
        const { items } = get()
        const existing = items.find((i) => i.id === product.id && i.size === size)
        if (existing) {
          set({
            items: items.map((i) =>
              i.id === product.id && i.size === size
                ? { ...i, quantity: i.quantity + quantity }
                : i
            )
          })
        } else {
          set({
            items: [
              ...items,
              {
                id: product.id,
                slug: product.slug,
                name: `${product.brand ? product.brand + ' ' : ''}${product.name}`,
                image: product.images?.[0] || '',
                size,
                quantity,
                price: product.finalPrice ?? product.price
              }
            ]
          })
        }
      },

      setQty(id, size, quantity) {
        const { items } = get()
        if (quantity <= 0) return get().remove(id, size)
        set({
          items: items.map((i) => (i.id === id && i.size === size ? { ...i, quantity } : i))
        })
      },

      remove(id, size) {
        set({ items: get().items.filter((i) => !(i.id === id && i.size === size)) })
      },

      clear() {
        set({ items: [] })
      },

      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),

      count() {
        return get().items.reduce((s, i) => s + i.quantity, 0)
      },
      subtotal() {
        return get().items.reduce((s, i) => s + i.price * i.quantity, 0)
      }
    }),
    {
      name: 'steps-cart',
      partialize: (state) => ({ items: state.items })
    }
  )
)
