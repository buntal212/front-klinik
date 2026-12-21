import { computed, ref, shallowRef, defineAsyncComponent, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { usePelayananStore } from '@/stores/pelayanan/pelayanan'
import { useAplikasiStore } from '@/stores/app/aplikasi'
import { useQuasar } from 'quasar'

/**
 * Composable untuk logika pelayanan ranap/Rawat Inap
 * Pattern ini diadapt dari usePelayanan.js namun berfungsi sebagai entry point
 * untuk IndexPage.vue yang membutuhkan menu, store, dan flag role.
 *
 * Catatan: $q digunakan untuk dialog konfirmasi Quasar
 */
export default function useLayanan() {
  const $q = useQuasar()
  const auth = useAplikasiStore()
  const route = useRoute()
  const store = usePelayananStore()

  // ===== DAFTAR MENU PELAYANAN =====
  // Setiap menu memiliki label, icon, nakes (role yang boleh), dan komponen async
  const menus = ref([
    {
      name: 'AnamnesisPage',
      label: 'Anamnesis',
      icon: 'icon-mat-medical_information',
      nakes: ['1', '2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/AnamnesisPage.vue')),
      ),
      click: async (val) => {
        // Confirmation for anamnesis entry
        const confirmed = await $q.dialog({
          title: 'Konfirmasi',
          message: 'Apakah Anda ingin memulai pemeriksaan anamnesis?',
          ok: { push: true, label: 'YA', color: 'positive' },
          cancel: { push: true, label: 'TIDAK', color: 'negative' }
        })
        if (confirmed) {
          menuDiganti(val)
        }
      },
    },
    {
      name: 'PemeriksaanPage',
      label: 'Pemeriksaan',
      icon: 'icon-my-stethoscope',
      nakes: ['1', '2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/PemeriksaanPage.vue')),
      ),
    },
    {
      name: 'PemeriksaanFisik',
      label: 'Pemeriksaan Fisik',
      icon: 'icon-mat-medical_services',
      nakes: ['1', '2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/PemeriksaanFisikPage.vue')),
      ),
    },
    {
      name: 'DiagTindPage',
      label: 'Diagnosa & Tindakan',
      icon: 'icon-mat-health_and_safety',
      nakes: ['1', '2', '3', '4', '5', '6'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/DiagnosaTindakanPage.vue')),
      ),
    },
    {
      name: 'Penunjang',
      label: 'Penunjang',
      icon: 'icon-mat-post_add',
      nakes: ['1', '2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/PenunjangPage.vue')),
      ),
    },
    {
      name: 'Cppt',
      label: 'CPPT',
      icon: 'icon-fa-book-medical-solid',
      nakes: ['1', '2', '3', '4', '5', '6'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/AsessmentulangPage.vue')),
      ),
    },
    {
      name: 'NurseNote',
      label: 'Nurse Note',
      icon: 'icon-mat-note_alt',
      nakes: ['2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/NurseNote.vue')),
      ),
    },
    {
      name: 'AsesmenUlang',
      label: 'Asesmen Ulang',
      icon: 'icon-mat-layers',
      nakes: ['2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/AsesmenUlangPage.vue')),
      ),
    },
    {
      name: 'konsulspesialis',
      label: 'Konsul Spesialis',
      icon: 'icon-mat-textsms',
      nakes: ['1', '2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/KonsulSpesialisPage.vue')),
      ),
    },
    {
      name: 'edukasi-page',
      label: 'Edukasi',
      icon: 'icon-mat-people_alt',
      nakes: ['1', '2', '3', '4', '5', '6', '', null],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/EdukasiPage.vue')),
      ),
    },
    {
      name: 'rekonsiliasi-obat',
      label: 'Rekonsiliasi Obat',
      icon: 'medication',
      nakes: ['4'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/RekonsiliasiObatPage.vue')),
      ),
    },
    {
      name: 'inform-consent-page',
      label: 'Informed Consent',
      icon: 'icon-mat-app_registration',
      nakes: ['1', '2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/InformedConsentPage.vue')),
      ),
    },
    {
      name: 'discharge-planning-page',
      label: 'Discharge Planning',
      icon: 'icon-mat-send_time_extension',
      nakes: ['2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/DischargePlanningPage.vue')),
      ),
    },
    {
      name: 'jasa-dan-konsul-page',
      label: 'Jaspel',
      icon: 'icon-mat-move_to_inbox',
      nakes: ['1', '2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/JadankonsulPage.vue')),
      ),
    },
    {
      name: 'mutasi',
      label: 'Mutasi Pasien',
      icon: 'icon-mat-transfer_within_a_station',
      nakes: ['2', '3'],
      comp: shallowRef(
        defineAsyncComponent(() => import('./components/MutasiPasienPage.vue')),
      ),
    },
  ])

  // ===== STATUS ROLE USER =====
  const nakes = computed(() => {
    return auth?.user?.pegawai?.kdgroupnakes
  })

  const isNakesValid = computed(() => {
    const kd = String(nakes.value || '').trim()
    return ['1', '2', '3', '4', '5', '6'].includes(kd)
  })

  const isMppRoute = computed(() => {
    const pathSegments = (route?.path || '').split('/').filter(Boolean)
    return pathSegments.includes('mpp')
  })

  const isRekamMedikRoute = computed(() => {
    const pathSegments = (route?.path || '').split('/').filter(Boolean)
    return pathSegments.includes('rekammedik')
  })

  const isAuditorRoute = computed(() => {
    const pathSegments = (route?.path || '').split('/').filter(Boolean)
    return pathSegments.includes('auditor')
  })

  // ===== FILTER MENU BERDASARKAN ROLE =====
  const filterredMenus = computed(() => {
    const byPass = ['sa']
    const user = auth?.user?.username

    // 1. Rute MPP: Tampilkan SEMUA menu ranap (Read-Only) + menu FORM MPP (untuk entri)
    if (isMppRoute.value) {
      return menus.value
    }

    // 2. Rute Rekam Medik & Auditor: Tampilkan SELURUH menu ranap reguler (Read-Only)
    if (isRekamMedikRoute.value || isAuditorRoute.value) {
      return menus.value.filter((menu) => menu?.mpp !== true)
    }

    // 3. User Programmer (sa): Tampilkan seluruh menu ranap reguler
    if (byPass.includes(user)) {
      return menus.value.filter((menu) => menu?.mpp !== true)
    }

    // 4. User non-nakes 1..6 di ranap reguler: Tampilkan seluruh menu (Read-Only)
    if (!isNakesValid.value) {
      return menus.value.filter((menu) => menu?.mpp !== true)
    }

    // 5. User nakes ranap reguler (dokter, perawat, dsb): Filter sesuai nakesnya
    return menus.value.filter((menu) => menu.nakes.includes(nakes.value) && menu?.mpp !== true)
  })

  // ===== STATE ACTIVE MENU =====
  const menu = ref(null)

  onMounted(() => {
    menu.value = filterredMenus.value[0]
  })

  function menuDiganti(val) {
    menu.value = val
  }

  // ===== RETURN =====
  return {
    auth,
    menu,
    filterredMenus,
    store,
    nakes,
    isNakesValid,
    isMppRoute,
    isRekamMedikRoute,
    isAuditorRoute,
    menuDiganti,
  }
}