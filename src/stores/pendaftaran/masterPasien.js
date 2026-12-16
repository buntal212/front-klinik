import { defineStore } from 'pinia'
import { api } from '@/boot/axios'
import { errorMessage } from '@/utils/notify'

export const useMasterPasienStore = defineStore('pendaftaran-master-pasien', {
  state: () => ({
    items: [],
    summary: { total: 0, aktif: 0, nonaktif: 0 },
    pagination: { page: 1, lastPage: 1, perPage: 15, total: 0 },
    isLoading: false,
    error: '',
  }),
  actions: {
    async fetchPatients(params = {}) {
      this.isLoading = true
      this.error = ''
      try {
        const cleanParams = Object.fromEntries(
          Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined),
        )
        const { data } = await api.get('/pendaftaran/pasien', { params: cleanParams })
        this.items = data.data ?? []
        this.summary = data.summary ?? { total: 0, aktif: 0, nonaktif: 0 }
        const meta = data.meta ?? {}
        this.pagination = {
          page: meta.current_page ?? 1,
          lastPage: meta.last_page ?? 1,
          perPage: meta.per_page ?? 15,
          total: meta.total ?? this.items.length,
        }
      } catch (error) {
        this.error = errorMessage(error, 'Daftar master pasien gagal dimuat.')
      } finally {
        this.isLoading = false
      }
    },
    async fetchDetail(id) {
      const { data } = await api.get(`/pendaftaran/pasien/${id}`)
      return data.data
    },
  },
})
