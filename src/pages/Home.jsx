import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Truck, MapPin, Instagram } from 'lucide-react'
import Seo from '../components/Seo'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { api } from '../lib/api'
import { BRAND } from '../config'

const MARQUEE_ITEMS = ['Streetwear', 'Basket', 'Running', '100% Original', 'Envíos a nivel nacional', 'Caracas']

export default function Home() {
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    api.get('/products?featured=1').then(setProducts).catch(() => setProducts([]))
    api.get('/categories').then(setCategories).catch(() => {})
  }, [])

  const featured = products?.slice(0, 4) || []

  return (
    <>
      <Seo
        title="Sneakers Originales en Caracas"
        description={`${BRAND.fullName} — Streetwear, basket y running. Mercancía 100% original. ${BRAND.location}. Envíos a nivel nacional. Compra directo por WhatsApp.`}
      />

      {/* ------------------------------- HERO ------------------------------- */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 26px)'
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-sm uppercase tracking-[0.3em] text-muted mb-6"
          >
            {BRAND.tagline}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="display text-[17vw] sm:text-[13vw] lg:text-[10rem] leading-[0.9]"
          >
            Pisa
            <br />
            <span className="text-outline-volt">firme.</span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-8 max-w-xl"
          >
            <p className="text-white/70 text-base sm:text-lg">
              Sneakers originales en Caracas. Streetwear, basket y running con envío a toda
              Venezuela — pide directo por WhatsApp y paga seguro.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link to="/tienda" className="btn-volt">
                Comprar ahora <ArrowRight size={16} />
              </Link>
              <a href={`https://www.instagram.com/${BRAND.instagramHandle.slice(1)}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <Instagram size={16} /> {BRAND.instagramHandle}
              </a>
            </div>
          </motion.div>
        </div>

        {/* Marquee */}
        <div className="marquee border-t border-line bg-volt text-black overflow-hidden" aria-hidden="true">
          <div className="marquee-track flex w-max py-2.5">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0">
                {MARQUEE_ITEMS.map((item) => (
                  <span key={item + k} className="font-display text-lg sm:text-xl uppercase tracking-wide px-6 flex items-center gap-6">
                    {item} <span className="text-black/40">•</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- DESTACADOS --------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="display text-4xl sm:text-5xl">
              Destacados <span className="text-volt">esta semana</span>
            </h2>
            <p className="text-sm text-muted mt-2">Los modelos que más están saliendo.</p>
          </div>
          <Link
            to="/tienda"
            className="hidden sm:inline-flex items-center gap-2 text-sm uppercase tracking-widest text-white/60 hover:text-volt transition-colors"
          >
            Ver todo <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {products === null
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>

        <Link to="/tienda" className="btn-ghost w-full sm:hidden mt-6">
          Ver todo el catálogo
        </Link>
      </section>

      {/* ---------------------------- CATEGORÍAS ---------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24">
        <h2 className="display text-4xl sm:text-5xl mb-8">
          Por <span className="text-outline">categoría</span>
        </h2>
        <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
          {(categories.length ? categories : [
            { slug: 'streetwear', name: 'Streetwear' },
            { slug: 'basket', name: 'Basket' },
            { slug: 'running', name: 'Running' }
          ]).map((cat, i) => (
            <Link
              key={cat.slug}
              to={`/tienda?categoria=${cat.slug}`}
              className="group relative border border-line bg-surface overflow-hidden aspect-[16/9] sm:aspect-[4/3] hover:border-white/50 transition-colors duration-200"
            >
              <span
                className="absolute inset-0 opacity-20 transition-opacity duration-300 group-hover:opacity-30"
                style={{
                  backgroundImage: `repeating-linear-gradient(${45 + i * 30}deg, #d4ff3f 0, #d4ff3f 2px, transparent 2px, transparent 22px)`
                }}
              />
              <span className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                <span className="font-display text-3xl sm:text-4xl uppercase leading-none group-hover:text-volt transition-colors">
                  {cat.name}
                </span>
                <ArrowRight size={20} className="text-white/50 group-hover:text-volt group-hover:translate-x-1 transition-all" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------------------- INFO STRIP ---------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24">
        <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
          {[
            { icon: BadgeCheck, title: '100% original', text: 'Mercancía verificada. Sin réplicas, sin sorpresas.' },
            { icon: Truck, title: 'Envíos a nivel nacional', text: 'Llega a todo el país. Costo calculado por WhatsApp según destino.' },
            { icon: MapPin, title: 'Retiro en Las Mercedes', text: BRAND.location + '. Prueba tu talla antes de llevártela.' }
          ].map((item) => (
            <div key={item.title} className="border border-line bg-surface p-6">
              <item.icon size={26} className="text-volt mb-4" />
              <h3 className="font-display text-xl uppercase mb-1.5">{item.title}</h3>
              <p className="text-sm text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------- CTA INSTAGRAM ---------------------------- */}
      <section className="mt-16 sm:mt-24 bg-volt text-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="display text-4xl sm:text-5xl uppercase">Síguenos en {BRAND.instagramHandle}</h2>
            <p className="mt-2 text-black/70 font-medium">Nuevos drops, tallas que llegan y contenido que no publicamos en la web.</p>
          </div>
          <a
            href={`https://www.instagram.com/${BRAND.instagramHandle.slice(1)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-black text-white font-semibold px-8 py-4 text-sm uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
          >
            <Instagram size={17} /> Ir al Instagram
          </a>
        </div>
      </section>
    </>
  )
}
