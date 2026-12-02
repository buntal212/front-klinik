import { defineBoot } from '#q-app'
import axios from 'axios'
import { useAuthStore } from '@/stores/global/auth'
import { useMenuStore } from '@/stores/global/menu'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'https://api.klinik.test/api/v1').replace(
  /\/$/,
  '',
)

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    Accept: 'application/json',
  },
})

let interceptorsAttached = false

export default defineBoot(({ app, router, store }) => {
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api

  if (interceptorsAttached) {
    return
  }

  interceptorsAttached = true

  api.interceptors.request.use((config) => {
    const authStore = useAuthStore(store)
    const token = authStore.token ?? window.localStorage.getItem('unik_access_token')

    if (token) {
      config.headers = config.headers ?? {}
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  })

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const status = error?.response?.status
      const config = error?.config ?? {}
      const requestUrl = String(config.url ?? '')
      const isLoginRequest = requestUrl.includes('/auth/login')

      if (status === 401 && !isLoginRequest && !config._skipAuthRedirect) {
        const authStore = useAuthStore(store)
        const menuStore = useMenuStore(store)

        authStore.clearSession()
        menuStore.reset()

        if (router.currentRoute.value.path !== '/login') {
          await router.replace('/login')
        }
      }

      return Promise.reject(error)
    },
  )
})
