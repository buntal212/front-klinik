import { defineStore } from 'pinia'
import { api } from '@/boot/axios'

const viewModeStorageKey = 'unik_menu_view_mode'

export const useMenuStore = defineStore('menu', {
  state: () => ({
    menus: [],
    isLoading: false,
    error: null,
    fetchPromise: null,
    viewMode: window.localStorage.getItem(viewModeStorageKey) === 'list' ? 'list' : 'grid',
  }),

  actions: {
    async fetchMenus(force = false) {
      if (!force && this.menus.length > 0) {
        return this.menus
      }

      if (this.fetchPromise) {
        return this.fetchPromise
      }

      this.isLoading = true
      this.error = null

      this.fetchPromise = (async () => {
        try {
          const { data } = await api.get('/admin/menus')

          this.menus = data?.data ?? []

          return this.menus
        } catch (error) {
          this.menus = []
          this.error =
            error?.response?.status === 401
              ? 'Sesi login telah berakhir. Silakan masuk kembali.'
              : (error?.response?.data?.message ?? 'Terjadi gangguan saat memuat menu.')

          return []
        } finally {
          this.isLoading = false
          this.fetchPromise = null
        }
      })()

      return this.fetchPromise
    },

    reset() {
      this.menus = []
      this.isLoading = false
      this.error = null
      this.fetchPromise = null
    },

    setViewMode(viewMode) {
      this.viewMode = viewMode === 'list' ? 'list' : 'grid'
      window.localStorage.setItem(viewModeStorageKey, this.viewMode)
    },
  },
})
