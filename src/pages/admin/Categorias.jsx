import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { api } from '../../lib/api'
import toast from 'react-hot-toast'

export default function Categorias() {
  const [categories, setCategories] = useState(null)
  const [editing, setEditing] = useState(null) // null = cerrado, {} = nueva, cat = editar
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const load = () => {
    api.get('/categories').then(setCategories).catch((e) => toast.error(e.message))
  }
  useEffect(() => {
    load()
  }, [])

  const openNew = () => {
    setEditing({})
    setName('')
    setDescription('')
  }

  const openEdit = (cat) => {
    setEditing(cat)
    setName(cat.name)
    setDescription(cat.description)
  }

  const save = async (e) => {
    e.preventDefault()
    try {
      if (editing.id) {
        await api.put(`/categories/${editing.id}`, { name, description })
        toast.success('Categoría actualizada')
      } else {
        await api.post('/categories', { name, description }, true)
        toast.success('Categoría creada')
      }
      setEditing(null)
      load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const remove = async (cat) => {
    if (!window.confirm(`¿Eliminar la categoría "${cat.name}"? Los productos quedarán sin categoría.`)) return
    try {
      await api.del(`/categories/${cat.id}`)
      toast.success('Categoría eliminada')
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display text-4xl uppercase">Categorías</h1>
          <p className="text-sm text-muted mt-1">{categories ? `${categories.length} categorías.` : 'Cargando…'}</p>
        </div>
        <button onClick={openNew} className="btn-volt">
          <Plus size={16} /> Nueva categoría
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="border border-volt/60 bg-surface p-5 space-y-4">
          <h2 className="font-display text-xl uppercase text-volt">
            {editing.id ? 'Editar categoría' : 'Nueva categoría'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cat-name" className="label">Nombre *</label>
              <input id="cat-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="cat-desc" className="label">Descripción</label>
              <input id="cat-desc" className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <p className="text-xs text-muted">El slug se genera automáticamente desde el nombre.</p>
          <div className="flex gap-3">
            <button type="submit" className="btn-volt">Guardar</button>
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost">Cancelar</button>
          </div>
        </form>
      )}

      <div className="border border-line divide-y divide-line">
        {(categories || []).map((cat) => (
          <div key={cat.id} className="flex items-center gap-4 p-4 bg-surface">
            <div className="flex-1 min-w-0">
              <p className="font-semibold">{cat.name}</p>
              <p className="text-xs text-muted mt-0.5">/{cat.slug}</p>
              {cat.description && <p className="text-sm text-muted mt-1 truncate">{cat.description}</p>}
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={() => openEdit(cat)}
                className="p-2 border border-line hover:border-volt hover:text-volt transition-colors"
                aria-label={`Editar ${cat.name}`}
              >
                <Pencil size={15} />
              </button>
              <button
                onClick={() => remove(cat)}
                className="p-2 border border-line hover:border-danger hover:text-danger transition-colors"
                aria-label={`Eliminar ${cat.name}`}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
        {categories && categories.length === 0 && (
          <p className="p-6 text-sm text-muted text-center">Aún no hay categorías. Crea la primera.</p>
        )}
      </div>
    </div>
  )
}
