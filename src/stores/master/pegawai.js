import { defineStore } from 'pinia'
import { api } from '@/boot/axios'
import { errorMessage } from '@/utils/notify'

function buildPegawaiFormData(payload, isUpdate = false) {
  const formData = new FormData()

  if (isUpdate) {
    formData.append('_method', 'PUT')
  }

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        formData.append(key, '')
      } else {
        value.forEach((item) => {
          formData.append(`${key}[]`, String(item))
        })
      }
      return
    }

    if (typeof value === 'boolean') {
      formData.append(key, value ? '1' : '0')
      return
    }

    formData.append(key, value)
  })

  return formData
}

export const usePegawaiStore = defineStore('master-pegawai', {
  state: () => ({
    items: [],
    summary: {
      total: 0,
      aktif: 0,
      nonaktif: 0,
      tenaga_kesehatan: 0,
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
    photoUrls: {},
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

        const { data } = await api.get('/master/pegawai', {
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

        const currentPage = data.meta?.current_page ?? 1
        const lastPage = data.meta?.last_page ?? 1
        this.nextPage = currentPage + 1
        this.hasMore = Boolean(data.links?.next) || currentPage < lastPage
        this.totalItems = data.meta?.total ?? this.items.length
      } catch (error) {
        this.error = errorMessage(error, 'Data pegawai belum dapat dimuat.')
      } finally {
        this.isLoading = false
        this.isLoadingMore = false
      }
    },

    async fetchSummary() {
      try {
        const { data } = await api.get('/master/pegawai/summary')
        this.summary = data
      } catch {
        // Summary fallback stays intact if request fails
      }
    },

    async fetchDetail(id) {
      this.isDetailLoading = true
      try {
        const { data } = await api.get(`/master/pegawai/${id}`)
        this.selected = data.data
        return this.selected
      } finally {
        this.isDetailLoading = false
      }
    },

    async save(payload, id = null, filters = {}) {
      this.isSaving = true
      try {
        const hasBinary = payload.foto instanceof File || Boolean(payload.remove_foto)
        let response

        if (hasBinary) {
          const formData = buildPegawaiFormData(payload, Boolean(id))
          response = await (id
            ? api.post(`/master/pegawai/${id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
              })
            : api.post('/master/pegawai', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
              }))
        } else {
          const jsonPayload = { ...payload }
          delete jsonPayload.foto
          delete jsonPayload.remove_foto
          response = await (id
            ? api.put(`/master/pegawai/${id}`, jsonPayload)
            : api.post('/master/pegawai', jsonPayload))
        }

        const saved = response.data.data
        this.revokePhotoUrl(saved.id)
        if (this.selected?.id === saved.id) {
          this.selected = saved
        }

        await Promise.all([this.fetchItems(filters, true), this.fetchSummary()])

        return saved
      } finally {
        this.isSaving = false
      }
    },

    async toggleStatus(pegawai, filters = {}) {
      const action = pegawai.is_active ? 'nonaktif' : 'aktif'
      const { data } = await api.patch(`/master/pegawai/${pegawai.id}/${action}`)
      const updated = data.data

      this.items = this.items.map((item) => (item.id === updated.id ? updated : item))
      if (this.selected?.id === updated.id) {
        this.selected = { ...this.selected, ...updated }
      }

      await Promise.all([this.fetchItems(filters, true), this.fetchSummary()])

      return updated
    },

    async fetchPhotoUrl(pegawaiId, force = false) {
      if (!pegawaiId) return null

      if (!force && this.photoUrls[pegawaiId]) {
        return this.photoUrls[pegawaiId]
      }

      try {
        const response = await api.get(`/master/pegawai/${pegawaiId}/foto`, {
          responseType: 'blob',
        })
        this.revokePhotoUrl(pegawaiId)
        const objectUrl = URL.createObjectURL(response.data)
        this.photoUrls = { ...this.photoUrls, [pegawaiId]: objectUrl }
        return objectUrl
      } catch {
        return null
      }
    },

    revokePhotoUrl(pegawaiId) {
      const current = this.photoUrls[pegawaiId]
      if (current) {
        URL.revokeObjectURL(current)
        const next = { ...this.photoUrls }
        delete next[pegawaiId]
        this.photoUrls = next
      }
    },

    async fetchDokumen(pegawaiId) {
      const { data } = await api.get(`/master/pegawai/${pegawaiId}/dokumen`)
      return data.data ?? []
    },

    async saveDokumen(pegawaiId, payload, dokumenId = null) {
      const formData = new FormData()
      if (dokumenId) {
        formData.append('_method', 'PUT')
      }

      Object.entries(payload).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') {
          return
        }
        formData.append(key, value)
      })

      const url = dokumenId
        ? `/master/pegawai/${pegawaiId}/dokumen/${dokumenId}`
        : `/master/pegawai/${pegawaiId}/dokumen`

      const { data } = await api.post(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      return data.data
    },

    async deleteDokumen(pegawaiId, dokumenId) {
      await api.delete(`/master/pegawai/${pegawaiId}/dokumen/${dokumenId}`)
    },

    async openDokumenFile(pegawaiId, dokumenId, { inline = false, filename = 'dokumen' } = {}) {
      const response = await api.get(`/master/pegawai/${pegawaiId}/dokumen/${dokumenId}/unduh`, {
        params: inline ? { inline: 1 } : {},
        responseType: 'blob',
      })

      const contentType = response.headers['content-type'] || 'application/octet-stream'
      const blob = new Blob([response.data], { type: contentType })
      const url = URL.createObjectURL(blob)

      if (inline) {
        window.open(url, '_blank', 'noopener,noreferrer')
        window.setTimeout(() => URL.revokeObjectURL(url), 60000)
        return
      }

      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 10000)
    },
  },
})
