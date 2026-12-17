import { defineStore } from 'pinia'
import { api } from '@/boot/axios'
import { errorMessage } from '@/utils/notify'

export const useObatStore = defineStore('master-obat', {
  state: () => ({
    items: [],
    summary: {
      total: 0,
      aktif: 0,
      nonaktif: 0,
    },
    selected: null,
    isLoading: false,
    isLoadingMore: false,
    isSaving: false,
    isDetailLoading: false,
    error: null,
    nextPage: 1,
    hasMore: false,
    totalItems: 0,
  }),

  actions: {
    async fetchItems(filters = {}, reset = true) {
      if (reset) {
        if (this.isLoading) return
        this.isLoading = true
        this.nextPage = 1
      } else {
        if (this.isLoading || this.isLoadingMore || !this.hasMore) return
        this.isLoadingMore = true
      }

      this.error = null

      try {
        const cleanFilters = Object.fromEntries(
          Object.entries(filters).filter(
            ([, val]) => val !== null && val !== undefined && val !== '',
          ),
        )

        const { data } = await api.get('/master/obat', {
          params: {
            ...cleanFilters,
            per_page: 15,
            page: reset ? 1 : this.nextPage,
          },
        })

        const incoming = data.data ?? []

        if (reset) {
          this.items = incoming
        } else {
          const existingIds = new Set(this.items.map((item) => item.id))
          const uniqueIncoming = incoming.filter((item) => !existingIds.has(item.id))
          this.items = [...this.items, ...uniqueIncoming]
        }

        if (data.summary) {
          this.summary = data.summary
        }

        const currentPage = data.meta?.current_page ?? 1
        const lastPage = data.meta?.last_page ?? 1
        this.nextPage = currentPage + 1
        this.hasMore = Boolean(data.links?.next) || currentPage < lastPage
        this.totalItems = data.meta?.total ?? this.items.length
      } catch (error) {
        this.error = errorMessage(error, 'Data obat belum dapat dimuat.')
      } finally {
        this.isLoading = false
        this.isLoadingMore = false
      }
    },

    async fetchSummary() {
      try {
        const { data } = await api.get('/master/obat/summary')
        this.summary = data
      } catch {
        // Abaikan jika refresh ringkasan latar belakang gagal
      }
    },

    async fetchDetail(id) {
      this.isDetailLoading = true
      try {
        const { data } = await api.get(`/master/obat/${id}`)
        this.selected = data.data
        return this.selected
      } finally {
        this.isDetailLoading = false
      }
    },

    async save(payload, id = null, filters = {}) {
      this.isSaving = true
      try {
        const body = {
          kode_kfa: payload.kode_kfa,
          nama_obat: payload.nama_obat,
          jenis: payload.jenis,
          bentuk_sediaan: payload.bentuk_sediaan || null,
          kekuatan: payload.kekuatan || null,
          satuan: payload.satuan || null,
          harga: payload.harga !== '' && payload.harga !== null ? Number(payload.harga) : null,
          is_active: Boolean(payload.is_active),
        }

        const response = await (id
          ? api.put(`/master/obat/${id}`, body)
          : api.post('/master/obat', body))
        const saved = response.data.data

        if (this.selected?.id === saved.id) {
          this.selected = saved
        }

        await Promise.all([this.fetchItems(filters, true), this.fetchSummary()])

        return saved
      } finally {
        this.isSaving = false
      }
    },

    async toggleStatus(obat, filters = {}) {
      const { data } = await api.patch(`/master/obat/${obat.id}/status`, {
        is_active: !obat.is_active,
      })
      const updated = data.data

      this.items = this.items.map((item) => (item.id === updated.id ? updated : item))
      if (this.selected?.id === updated.id) {
        this.selected = { ...this.selected, ...updated }
      }

      await Promise.all([this.fetchItems(filters, true), this.fetchSummary()])

      return updated
    },
  },
})
