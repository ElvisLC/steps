import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api, getToken, setToken } from '../lib/api'

export const useAuth = create(
  persist(
    (set) => ({
      user: null,
      token: null,

      async login(username, password) {
        const data = await api.post('/auth/login', { username, password })
        setToken(data.token)
        set({ token: data.token, user: data.user })
        return data.user
      },

      async me() {
        if (!getToken()) return null
        const { user } = await api.get('/auth/me') // getToken via headers en request
        set({ user })
        return user
      },

      logout() {
        setToken(null)
        set({ token: null, user: null })
      }
    }),
    { name: 'steps-auth' }
  )
)
