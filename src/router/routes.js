import launcherRoutes from './modules/launcher.js'
import masterRoutes from './modules/master.js'

const globalRoutes = [
  {
    path: '/:catchAll(.*)*',
    meta: { requiresAuth: true },
    component: () => import('@/pages/global/notfound/IndexPage.vue'),
  },
]

export default [...launcherRoutes, ...masterRoutes, ...globalRoutes]
