import { defineStore } from 'pinia'
import { api } from '@/boot/axios'
import { errorMessage } from '@/utils/notify'

export const usePelayananStore = defineStore('pelayanan', {
  state: () => ({
    items: [],
    summary: { total: 0, planned: 0, arrived: 0, 'in-progress': 0, finished: 0 },
    pagination: { page: 1, lastPage: 1, perPage: 15, total: 0 },
    isLoading: false,
    isLoadingMore: false,
    isInitialLoad: false,
    hasMore: false,
    nextPage: 1,
    error: null,
    detail: null,
    isDetailLoading: false,
    detailError: null,
    isSaving: false,
  }),

  actions: {
    async fetchVisits(params = {}) {
      const isReset = params.reset === true || (params.reset === undefined && this.items.length === 0)
      if (isReset) {
        if (this.isLoading && this.items.length > 0) return
        this.isLoading = true
        this.isInitialLoad = this.items.length === 0
        this.nextPage = 1
        this.isLoadingMore = false
        this.hasMore = true
      } else {
        if (this.isLoading || this.isLoadingMore || !this.hasMore) return
        this.isLoadingMore = true
      }

      this.error = null

      try {
        const cleanParams = Object.fromEntries(
          Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined),
        )

        const { data } = await api.get('/pelayanan/kunjungan', {
          params: {
            ...cleanParams,
            per_page: 15,
            page: isReset ? 1 : (this.nextPage || 1),
          },
        })

        // Normalize payload: support {data:[...], meta} and bare array.
        const raw = data?.data
        const incoming = Array.isArray(raw)
          ? raw
          : Array.isArray(data)
            ? data
            : []

        if (isReset) {
          this.items = incoming
        } else {
          const existingIds = new Set(this.items.map((item) => item.id))
          const uniqueIncoming = incoming.filter((item) => !existingIds.has(item.id))
          this.items = [...this.items, ...uniqueIncoming]
        }

        if (data?.summary) {
          this.summary = data.summary
        }

        const meta = data?.meta ?? {}
        const currentPage = meta.current_page ?? 1
        const lastPage = meta.last_page ?? 1
        this.nextPage = currentPage + 1
        // Infinite scroll: hasMore is true if there's a next link or current page < last page
        this.hasMore = Boolean(data?.links?.next) || currentPage < lastPage
        this.pagination = {
          page: currentPage,
          lastPage,
          perPage: meta.per_page ?? 15,
          total: meta.total ?? this.items.length,
        }
        // Endpoint tidak mengembalikan links; pakai penentu numeric yang dapat dipercaya.
        const hasNextPage = Boolean(data?.links?.next) || currentPage < lastPage
        this.hasMore = hasNextPage && this.items.length < this.pagination.total
      } catch (error) {
        this.error = errorMessage(error, 'Daftar kunjungan pelayanan gagal dimuat.')
        // Reset the "more pages" flag so a retry can fetch the same page again.
        if (isReset) this.hasMore = false
      } finally {
        this.isLoading = false
        this.isInitialLoad = false
        this.isLoadingMore = false // Jangan pernah menahan state loading lebih
      }
    },

    async fetchSummary() {
      try {
        const { data } = await api.get('/pelayanan/kunjungan/summary')
        this.summary = data.data ?? data
      } catch {
        // ignore
      }
    },

    async fetchDetail(id) {
      this.isDetailLoading = true
      this.detailError = null
      try {
        const { data } = await api.get(`/pelayanan/kunjungan/${id}`)
        const detail = data?.data ?? null
        this.detail = detail
        return detail
      } catch (error) {
        this.detail = null
        this.detailError = errorMessage(error, 'Detail kunjungan gagal dimuat.')
        throw error
      } finally {
        this.isDetailLoading = false
      }
    },

    async saveExamination(visitId, payload) {
      this.isSaving = true
      try {
        const { data } = await api.post(`/pelayanan/kunjungan/${visitId}/pemeriksaan`, payload)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async updateStatus(visitId, status) {
      const { data } = await api.patch(`/pelayanan/kunjungan/${visitId}/status`, {
        encounter_status: status,
      })
      return data.data
    },
  },
})