const pelayananRoutes = [
  {
    path: '/pelayanan',
    component: () => import('@/layouts/ModuleLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'pelayanan-index',
        component: () => import('@/pages/pelayanan/IndexPage.vue'),
      },
    ],
  },
]
export default pelayananRoutes
