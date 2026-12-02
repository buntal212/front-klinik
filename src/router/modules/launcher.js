const launcherRoutes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'main-menu',
        meta: { requiresAuth: true },
        component: () => import('@/pages/global/applicationlauncher/IndexPage.vue'),
      },
      {
        path: 'login',
        name: 'login',
        meta: { guestOnly: true },
        component: () => import('@/pages/global/login/IndexPage.vue'),
      },
      {
        path: 'second',
        name: 'second',
        meta: { requiresAuth: true },
        component: () => import('@/pages/global/second/IndexPage.vue'),
      },
    ],
  },
  {
    path: '/menu/:kode',
    component: () => import('@/layouts/ModuleLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'module-menu',
        component: () => import('@/pages/global/menulauncher/IndexPage.vue'),
      },
    ],
  },
]

export default launcherRoutes
