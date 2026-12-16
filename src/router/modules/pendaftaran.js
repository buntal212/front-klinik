const pendaftaranRoutes = [
  {
    path: '/pendaftaran',
    component: () => import('@/layouts/ModuleLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'master-pasien',
        name: 'pendaftaran-master-pasien',
        component: () => import('@/pages/pendaftaran/master-pasien/IndexPage.vue'),
      },
      {
        path: 'registrasi-kunjungan',
        name: 'pendaftaran-registrasi-kunjungan',
        component: () => import('@/pages/pendaftaran/registrasi-kunjungan/IndexPage.vue'),
      },
      {
        path: 'riwayat',
        name: 'pendaftaran-riwayat',
        component: () => import('@/pages/pendaftaran/riwayat/IndexPage.vue'),
      },
    ],
  },
]
export default pendaftaranRoutes
