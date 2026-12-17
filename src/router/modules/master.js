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
      {
        path: 'poli',
        name: 'master-poli',
        component: () => import('@/pages/master/poli/IndexPage.vue'),
      },
      {
        path: 'sistem-bayar',
        name: 'master-sistem-bayar',
        component: () => import('@/pages/master/sistembayar/IndexPage.vue'),
      },
      {
        path: 'daerah',
        name: 'master-daerah',
        component: () => import('@/pages/master/daerah/IndexPage.vue'),
      },
      {
        path: 'diagnosa',
        name: 'master-diagnosa',
        component: () => import('@/pages/master/diagnosa/IndexPage.vue'),
      },
      {
        path: 'tindakan',
        name: 'master-tindakan',
        component: () => import('@/pages/master/tindakan/IndexPage.vue'),
      },
      {
        path: 'obat',
        name: 'master-obat',
        component: () => import('@/pages/master/obat/IndexPage.vue'),
      },
      {
        path: 'tarif',
        name: 'master-tarif',
        component: () => import('@/pages/master/tarif/IndexPage.vue'),
      },
    ],
  },
]
export default masterRoutes
