/**
 * Logo oficial de Steps CCS.
 * El archivo es blanco sobre negro: `mix-blend-mode: screen` hace que el
 * fondo negro se integre con el fondo oscuro del sitio y el arte blanco
 * quede nítido.
 */
export default function Logo({ className = 'w-9 h-9' }) {
  return (
    <img
      src="/logo.jpg"
      alt="Steps CCS"
      className={`${className} object-contain mix-blend-screen select-none`}
      draggable={false}
    />
  )
}
