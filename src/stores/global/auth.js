import { defineStore } from 'pinia'
import { api } from '@/boot/axios'
import { useMenuStore } from '@/stores/global/menu'

export const TOKEN_STORAGE_KEY = 'unik_access_token'

function getStoredToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: getStoredToken(),
    user: null,
    isValidated: false,
    validationPromise: null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user && state.isValidated),
  },

  actions: {
    setToken(token) {
      this.token = token || null

      if (this.token) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, this.token)
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY)
      }
    },

    clearSession() {
      this.setToken(null)
      this.user = null
      this.isValidated = false
    },

    async login(credentials) {
      const { data } = await api.post('/auth/login', credentials)

      this.setToken(data.access_token)
      this.user = data.user ?? null
      this.isValidated = Boolean(this.token && this.user)

      return data
    },

    async ensureSessionValidated() {
      const storedToken = getStoredToken()

      if (storedToken !== this.token) {
        this.token = storedToken
        this.user = null
        this.isValidated = false
      }

      if (!this.token) {
        this.user = null
        this.isValidated = true

        return false
      }

      if (this.isValidated && this.user) {
        return true
      }

      if (this.validationPromise) {
        return this.validationPromise
      }

      this.validationPromise = (async () => {
        try {
          const { data } = await api.get('/auth/user', { _skipAuthRedirect: true })

          this.user = data?.data ?? null
          this.isValidated = Boolean(this.user)

          if (!this.isValidated) {
            this.clearSession()
            useMenuStore().reset()
          }

          return this.isValidated
        } catch (error) {
          if (error?.response?.status === 401 || !error?.response) {
            this.clearSession()
            useMenuStore().reset()
          } else {
            this.user = null
            this.isValidated = false
          }

          return false
        } finally {
          this.validationPromise = null
        }
      })()

      return this.validationPromise
    },

    async logout() {
      const menuStore = useMenuStore()

      try {
        if (this.token) {
          await api.post('/auth/logout', null, { _skipAuthRedirect: true })
        }
      } catch {
        // Tetap bersihkan sesi lokal meskipun token sudah kedaluwarsa di server.
      } finally {
        this.clearSession()
        menuStore.reset()
      }
    },
  },
})
