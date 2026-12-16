import { defineStore } from 'pinia'
import { api } from '@/boot/axios'

export const useRegistrasiKunjunganStore = defineStore('pendaftaran-registrasi-kunjungan', {
  state: () => ({
    options: {
      polis: [],
      doctors: [],
      payers: [],
      education: [],
    },
    isLoadingOptions: false,
  }),
  actions: {
    async fetchOptions() {
      this.isLoadingOptions = true
      try {
        const { data } = await api.get('/pendaftaran/options')
        this.options = data
      } finally {
        this.isLoadingOptions = false
      }
    },
    async searchPatients(query) {
      const { data } = await api.get('/pendaftaran/pasien/search', { params: { query } })
      return data.data ?? []
    },
    async fetchPatient(id) {
      const { data } = await api.get(`/pendaftaran/pasien/${id}`)
      return data.data
    },
    async saveRegistration(payload) {
      const { data } = await api.post('/pendaftaran/kunjungan', payload)
      return data.data
    },
    async fetchRegion(level, params = {}) {
      const { data } = await api.get(`/master/wilayah/${level}`, {
        params: { ...params, per_page: 100 },
      })
      return data.data ?? []
    },
  },
})
