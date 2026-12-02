import { defineRouter } from '#q-app'
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router'

import routes from './routes.js'
import { useAuthStore } from '@/stores/global/auth'

export default defineRouter(({ store }) => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  })

  Router.beforeEach(async (to) => {
    const authStore = useAuthStore(store)
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
    const guestOnly = to.matched.some((record) => record.meta.guestOnly)

    if (!requiresAuth && !guestOnly) {
      return true
    }

    const isAuthenticated = await authStore.ensureSessionValidated()

    if (requiresAuth && !isAuthenticated) {
      if (to.path === '/login') {
        return true
      }

      return { path: '/login', replace: true }
    }

    if (guestOnly && isAuthenticated) {
      if (to.path === '/') {
        return true
      }

      return { path: '/', replace: true }
    }

    return true
  })

  return Router
})
