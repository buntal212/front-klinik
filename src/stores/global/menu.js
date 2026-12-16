import { defineStore } from 'pinia'
import { api } from '@/boot/axios'
import { errorMessage } from '@/utils/notify'

const viewModeStorageKey = 'unik_menu_view_mode'

export function normalizeRoutePath(path) {
  if (!path) return ''

  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

export function matchesRoutePath(currentPath, targetPath) {
  const current = normalizeRoutePath(currentPath)
  const target = normalizeRoutePath(targetPath)

  if (!current || !target) return false

  return current === target || current.startsWith(`${target}/`)
}

export const useMenuStore = defineStore('menu', {
  state: () => ({
    menus: [],
    isLoading: false,
    error: null,
    fetchPromise: null,
    viewMode: window.localStorage.getItem(viewModeStorageKey) === 'list' ? 'list' : 'grid',
  }),

  getters: {
    findMenuByRoute: (state) => (route) => {
      if (!route || state.menus.length === 0) {
        return null
      }

      const rawKode = route.params?.kode
      const menuKode = Array.isArray(rawKode) ? rawKode[0] : rawKode
      if (typeof menuKode === 'string' && menuKode.length > 0) {
        return state.menus.find((menu) => menu.kode === menuKode) ?? null
      }

      const currentPath = normalizeRoutePath(route.path)
      if (!currentPath) {
        return null
      }

      let bestSubMatch = null

      for (const menu of state.menus) {
        for (const sub of menu.submenus ?? []) {
          if (!sub.route) continue

          const subRoute = normalizeRoutePath(sub.route)
          if (currentPath === subRoute) {
            return menu
          }

          if (matchesRoutePath(currentPath, subRoute)) {
            if (!bestSubMatch || subRoute.length > bestSubMatch.length) {
              bestSubMatch = { menu, length: subRoute.length }
            }
          }
        }
      }

      if (bestSubMatch) {
        return bestSubMatch.menu
      }

      const directMenuMatch = state.menus.find(
        (menu) => menu.route && matchesRoutePath(currentPath, menu.route),
      )
      if (directMenuMatch) {
        return directMenuMatch
      }

      const prefixMenuMatch = state.menus.find(
        (menu) => menu.kode && matchesRoutePath(currentPath, `/${menu.kode}`),
      )
      if (prefixMenuMatch) {
        return prefixMenuMatch
      }

      const metaKode = route.meta?.menuKode
      if (typeof metaKode === 'string' && metaKode.length > 0) {
        return state.menus.find((menu) => menu.kode === metaKode) ?? null
      }

      return null
    },
  },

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
              : errorMessage(error, 'Terjadi gangguan saat memuat menu.')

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
