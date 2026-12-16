import { defineStore } from 'pinia'
import { api } from '@/boot/axios'
import { errorMessage } from '@/utils/notify'

const LEVEL_DEFAULT_PER_PAGE = {
  provinsi: 40,
  kabupaten: 30,
  kecamatan: 30,
  kelurahan: 30,
}

const LEVEL_LABELS = {
  provinsi: 'provinsi',
  kabupaten: 'kabupaten/kota',
  kecamatan: 'kecamatan',
  kelurahan: 'desa/kelurahan',
}

function createLevelState() {
  return {
    items: [],
    isLoading: false,
    isLoadingMore: false,
    error: null,
    nextPage: 1,
    hasMore: false,
    total: 0,
  }
}

export const useDaerahStore = defineStore('master-daerah', {
  state: () => ({
    summary: {
      provinsi: 0,
      kabupaten: 0,
      kecamatan: 0,
      kelurahan: 0,
    },
    levels: {
      provinsi: createLevelState(),
      kabupaten: createLevelState(),
      kecamatan: createLevelState(),
      kelurahan: createLevelState(),
    },
  }),

  actions: {
    async fetchSummary() {
      try {
        const { data } = await api.get('/master/wilayah/summary')
        this.summary = data
      } catch {
        // Keep existing summary values if request fails
      }
    },

    async fetchLevel(level, filters = {}, reset = true) {
      const state = this.levels[level]
      if (!state) return

      if (reset) {
        if (state.isLoading) return
        state.isLoading = true
        state.nextPage = 1
      } else {
        if (state.isLoading || state.isLoadingMore || !state.hasMore) return
        state.isLoadingMore = true
      }

      state.error = null

      try {
        const cleanFilters = Object.fromEntries(
          Object.entries(filters).filter(
            ([, val]) => val !== null && val !== undefined && val !== '',
          ),
        )

        const { data } = await api.get(`/master/wilayah/${level}`, {
          params: {
            ...cleanFilters,
            per_page: LEVEL_DEFAULT_PER_PAGE[level] ?? 30,
            page: reset ? 1 : state.nextPage,
          },
        })

        const incoming = data.data ?? []

        if (reset) {
          state.items = incoming
        } else {
          const existingCodes = new Set(state.items.map((item) => item.kode))
          const uniqueIncoming = incoming.filter((item) => !existingCodes.has(item.kode))
          state.items = [...state.items, ...uniqueIncoming]
        }

        const currentPage = data.meta?.current_page ?? 1
        const lastPage = data.meta?.last_page ?? 1
        state.nextPage = currentPage + 1
        state.hasMore = Boolean(data.links?.next) || currentPage < lastPage
        state.total = data.meta?.total ?? state.items.length
      } catch (error) {
        state.error = errorMessage(
          error,
          `Data ${LEVEL_LABELS[level] ?? 'wilayah'} belum dapat dimuat.`,
        )
      } finally {
        state.isLoading = false
        state.isLoadingMore = false
      }
    },

    async fetchOptions(level, params = {}) {
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, val]) => val !== null && val !== undefined && val !== ''),
      )

      const { data } = await api.get(`/master/wilayah/${level}`, {
        params: {
          ...cleanParams,
          per_page: params.per_page ?? 50,
          page: 1,
        },
      })

      return data.data ?? []
    },
  },
})
