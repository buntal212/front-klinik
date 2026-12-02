const masterRoutes = [
  {
    path: '/master',
    component: () => import('@/layouts/ModuleLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'pegawai',
        name: 'master-pegawai',
        component: () => import('@/pages/master/pegawai/IndexPage.vue'),
      },
      {
        path: 'profesi',
        name: 'master-profesi',
        component: () => import('@/pages/master/profesi/IndexPage.vue'),
      },
      {
        path: 'jabatan',
        name: 'master-jabatan',
        component: () => import('@/pages/master/jabatan/IndexPage.vue'),
      },
      {
        path: 'unit-kerja',
        name: 'master-unit-kerja',
        component: () => import('@/pages/master/unitkerja/IndexPage.vue'),
      },
      {
        path: 'status-kepegawaian',
        name: 'master-status-kepegawaian',
        component: () => import('@/pages/master/statuskepegawaian/IndexPage.vue'),
      },
      {
        path: 'pendidikan',
        name: 'master-pendidikan',
        component: () => import('@/pages/master/pendidikan/IndexPage.vue'),
      },
    ],
  },
]
export default masterRoutes
