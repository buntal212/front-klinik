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
    syncVisitInList(detail) {
      if (!detail?.id) return
      const idx = this.items.findIndex((item) => item.id === detail.id)
      if (idx === -1) return
      this.items[idx] = {
        ...this.items[idx],
        encounter_status: detail.encounter_status ?? this.items[idx].encounter_status,
        chief_complaint: detail.chief_complaint ?? this.items[idx].chief_complaint,
        examination: detail.examination
          ? {
              id: detail.examination.id,
              examined_at: detail.examination.examined_at,
            }
          : this.items[idx].examination,
      }
    },

    async fetchVisits(params = {}) {
      const isReset =
        params.reset === true || (params.reset === undefined && this.items.length === 0)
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
            page: isReset ? 1 : this.nextPage || 1,
          },
        })

        const raw = data?.data
        const incoming = Array.isArray(raw) ? raw : Array.isArray(data) ? data : []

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
        this.pagination = {
          page: currentPage,
          lastPage,
          perPage: meta.per_page ?? 15,
          total: meta.total ?? this.items.length,
        }
        const hasNextPage = Boolean(data?.links?.next) || currentPage < lastPage
        this.hasMore = hasNextPage && this.items.length < this.pagination.total
      } catch (error) {
        this.error = errorMessage(error, 'Daftar kunjungan pelayanan gagal dimuat.')
        if (isReset) this.hasMore = false
      } finally {
        this.isLoading = false
        this.isInitialLoad = false
        this.isLoadingMore = false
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
        if (detail) this.syncVisitInList(detail)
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
        this.detail = data.data
        this.syncVisitInList(this.detail)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async saveAsesmenVital(visitId, payload) {
      this.isSaving = true
      try {
        const { data } = await api.post(`/pelayanan/kunjungan/${visitId}/asesmen-vital`, payload)
        this.detail = data.data
        this.syncVisitInList(this.detail)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async saveSoap(visitId, payload) {
      this.isSaving = true
      try {
        const { data } = await api.post(`/pelayanan/kunjungan/${visitId}/soap`, payload)
        this.detail = data.data
        this.syncVisitInList(this.detail)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async saveDiagnosaTindakan(visitId, payload) {
      this.isSaving = true
      try {
        const { data } = await api.post(
          `/pelayanan/kunjungan/${visitId}/diagnosa-tindakan`,
          payload,
        )
        this.detail = data.data
        this.syncVisitInList(this.detail)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async saveResep(visitId, payload) {
      this.isSaving = true
      try {
        const { data } = await api.post(`/pelayanan/kunjungan/${visitId}/resep`, payload)
        this.detail = data.data
        this.syncVisitInList(this.detail)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async saveOrderLab(visitId, payload) {
      this.isSaving = true
      try {
        const { data } = await api.post(`/pelayanan/kunjungan/${visitId}/order-lab`, payload)
        this.detail = data.data
        this.syncVisitInList(this.detail)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async deleteOrderLab(visitId, orderId) {
      this.isSaving = true
      try {
        const { data } = await api.delete(`/pelayanan/kunjungan/${visitId}/order-lab/${orderId}`)
        this.detail = data.data
        this.syncVisitInList(this.detail)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async saveTindakLanjut(visitId, payload) {
      this.isSaving = true
      try {
        const { data } = await api.post(`/pelayanan/kunjungan/${visitId}/tindak-lanjut`, payload)
        this.detail = data.data
        this.syncVisitInList(this.detail)
        return data.data
      } finally {
        this.isSaving = false
      }
    },

    async updateStatus(visitId, status) {
      this.isSaving = true
      try {
        const { data } = await api.patch(`/pelayanan/kunjungan/${visitId}/status`, {
          encounter_status: status,
        })
        const updated = data?.data ?? null
        if (updated) {
          if (this.detail?.id === visitId) {
            this.detail = updated
          }
          this.syncVisitInList(updated)
        }
        return updated
      } finally {
        this.isSaving = false
      }
    },
  },
})
