import { useEffect } from 'react'

const setMeta = (attr, key, value) => {
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!value) {
    if (el) el.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

/**
 * SEO ligero por página: title, description, Open Graph y JSON-LD opcional.
 */
export default function Seo({ title, description, image, url, jsonLd }) {
  useEffect(() => {
    const full = title ? `${title} — Steps CCS` : 'STEPS CCS — Sneakers Originales · Caracas'
    document.title = full
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:image', image)
    if (url) {
      setMeta('property', 'og:url', url)
      let canon = document.querySelector('link[rel="canonical"]')
      if (!canon) {
        canon = document.createElement('link')
        canon.rel = 'canonical'
        document.head.appendChild(canon)
      }
      canon.href = url
    }
    let script = document.getElementById('seo-jsonld')
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script')
        script.id = 'seo-jsonld'
        script.type = 'application/ld+json'
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(jsonLd)
    } else if (script) {
      script.remove()
    }
    return () => {
      if (url) {
        const canon = document.querySelector('link[rel="canonical"]')
        if (canon) canon.remove()
      }
    }
  }, [title, description, image, url, jsonLd])

  return null
}
