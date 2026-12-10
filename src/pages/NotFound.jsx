import { Link } from 'react-router-dom'
import Seo from '../components/Seo'

export default function NotFound() {
  return (
    <>
      <Seo title="Página no encontrada" />
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <p className="display text-[8rem] sm:text-[12rem] leading-none text-outline select-none" aria-hidden="true">
          404
        </p>
        <h1 className="display text-3xl sm:text-4xl uppercase mt-2">Te saliste del camino</h1>
        <p className="text-muted mt-3 max-w-sm">
          Esta página no existe. Vuelve al catálogo y pisa de nuevo sobre firme.
        </p>
        <Link to="/" className="btn-volt mt-8">Volver al inicio</Link>
      </div>
    </>
  )
}
