import { api } from '@/boot/axios'
import { errorMessage } from '@/utils/notify'

export function createReferenceStore(endpoint) {
  return {
    state: () => ({
      items: [],
      options: [],
      isLoading: false,
      isSaving: false,
      error: null,
      pagination: {
        page: 1,
        perPage: 15,
        total: 0,
        lastPage: 1,
      },
    }),

    actions: {
      async fetchItems(params = {}) {
        this.isLoading = true
        this.error = null
        try {
          const { data } = await api.get(endpoint, {
            params: {
              page: params.page ?? this.pagination.page ?? 1,
              per_page: params.per_page ?? this.pagination.perPage ?? 15,
              ...(params.search ? { search: params.search } : {}),
              ...(params.is_active !== undefined && params.is_active !== null
                ? { is_active: params.is_active }
                : {}),
            },
          })

          this.items = data.data ?? []
          this.pagination = {
            page: data.meta?.current_page ?? 1,
            perPage: data.meta?.per_page ?? 15,
            total: data.meta?.total ?? this.items.length,
            lastPage: data.meta?.last_page ?? 1,
          }
        } catch (error) {
          this.error = errorMessage(error, 'Data belum dapat dimuat.')
        } finally {
          this.isLoading = false
        }
      },

      async fetchOptions(force = false) {
        if (!force && this.options.length > 0) {
          return this.options
        }

        const { data } = await api.get(endpoint, {
          params: { active_only: 1, per_page: 100 },
        })
        this.options = data.data ?? []

        return this.options
      },

      async save(item, fetchParams = {}) {
        this.isSaving = true
        try {
          const { id, ...payload } = item
          await (id ? api.put(`${endpoint}/${id}`, payload) : api.post(endpoint, payload))
          await this.fetchItems(fetchParams)
          await this.fetchOptions(true)
        } finally {
          this.isSaving = false
        }
      },

      async toggleStatus(item, fetchParams = {}) {
        const action = item.is_active ? 'nonaktif' : 'aktif'
        await api.patch(`${endpoint}/${item.id}/${action}`)
        await this.fetchItems(fetchParams)
        await this.fetchOptions(true)
      },

      async remove(item, fetchParams = {}) {
        await api.delete(`${endpoint}/${item.id}`)
        await this.fetchItems(fetchParams)
        await this.fetchOptions(true)
      },
    },
  }
}
