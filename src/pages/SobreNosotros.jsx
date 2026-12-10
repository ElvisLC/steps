import { Link } from 'react-router-dom'
import { MapPin, Instagram, BadgeCheck, Truck, MessageCircle } from 'lucide-react'
import Seo from '../components/Seo'
import { BRAND, waLink } from '../config'

export default function SobreNosotros() {
  return (
    <>
      <Seo
        title="Sobre Nosotros"
        description={`${BRAND.fullName} — tienda de sneakers originales en Caracas. Streetwear, basket y running con envíos a nivel nacional.`}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20">
        <h1 className="display text-5xl sm:text-7xl">
          No vendemos<br />
          <span className="text-outline-volt">zapatos.</span><br />
          Vendemos pasos.
        </h1>

        <div className="mt-10 space-y-6 text-white/75 leading-relaxed max-w-2xl">
          <p>
            <strong className="text-white">Steps CCS</strong> nació en Las Mercedes, Caracas, con una idea
            simple: que comprar un par original no sea un dolor de cabeza. Cansados del mercado
            lleno de réplicas y de precios sorpresa, montamos una tienda donde todo lo que ves
            es 100% original, con el precio claro desde el primer mensaje.
          </p>
          <p>
            Trabajamos streetwear, basket y running porque son los estilos que pisamos todos
            los días. Cada modelo que entra al catálogo pasa por nuestra propia verificación:
            caja, costuras, plantilla y etiquetas. Si no lo usaríamos nosotros, no lo
            publicamos.
          </p>
          <p>
            La compra es directa: eliges tu modelo y tu talla, nos escribes por WhatsApp y
            coordinamos pago y entrega. Envíos a nivel nacional o retiro en tienda para que
            pruebes tu talla antes de llevártela.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 mt-12">
          {[
            { icon: BadgeCheck, label: 'Originalidad garantizada' },
            { icon: Truck, label: 'Envíos a nivel nacional' },
            { icon: MapPin, label: 'Retiro en Las Mercedes' }
          ].map((item) => (
            <div key={item.label} className="border border-line bg-surface p-5 flex items-center gap-3">
              <item.icon size={22} className="text-volt shrink-0" />
              <span className="text-sm font-semibold">{item.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-12 border border-volt bg-volt/5 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h2 className="font-display text-2xl uppercase mb-1">¿Hablamos?</h2>
            <p className="text-sm text-white/70">
              Escríbenos por WhatsApp o síguenos en Instagram para ver los nuevos drops.
            </p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn-volt flex-1 sm:flex-none">
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" className="btn-ghost flex-1 sm:flex-none">
              <Instagram size={16} /> Instagram
            </a>
          </div>
        </div>

        <div className="mt-12 border border-line bg-surface p-6 flex items-start gap-4">
          <MapPin size={22} className="text-volt shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">{BRAND.location}</p>
            <p className="text-muted mt-1">
              Visítanos para probarte tu talla o pasa a retirar tu pedido.
            </p>
          </div>
        </div>

        <div className="mt-12 mb-4">
          <Link to="/tienda" className="text-sm uppercase tracking-widest text-white/60 hover:text-volt transition-colors">
            ← Volver al catálogo
          </Link>
        </div>
      </div>
    </>
  )
}
