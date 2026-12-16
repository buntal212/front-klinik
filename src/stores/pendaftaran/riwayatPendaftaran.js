import { defineStore } from 'pinia'
import { api } from '@/boot/axios'
import { errorMessage } from '@/utils/notify'

export const useRiwayatPendaftaranStore = defineStore('pendaftaran-riwayat', {
  state: () => ({
    items: [],
    summary: { total: 0, hari_ini: 0, kunjungan_baru: 0 },
    pagination: { page: 1, lastPage: 1, perPage: 15, total: 0 },
    isLoading: false,
    error: '',
  }),
  actions: {
    async fetchVisits(params = {}) {
      this.isLoading = true
      this.error = ''
      try {
        const cleanParams = Object.fromEntries(
          Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined),
        )
        const { data } = await api.get('/pendaftaran/kunjungan', { params: cleanParams })
        this.items = data.data ?? []
        this.summary = data.summary ?? { total: 0, hari_ini: 0, kunjungan_baru: 0 }
        const meta = data.meta ?? {}
        this.pagination = {
          page: meta.current_page ?? 1,
          lastPage: meta.last_page ?? 1,
          perPage: meta.per_page ?? 15,
          total: meta.total ?? this.items.length,
        }
      } catch (error) {
        this.error = errorMessage(error, 'Riwayat pendaftaran gagal dimuat.')
      } finally {
        this.isLoading = false
      }
    },
    async fetchDetail(id) {
      const { data } = await api.get(`/pendaftaran/kunjungan/${id}`)
      return data.data
    },
  },
})
