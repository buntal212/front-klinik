import { computed, ref, watchEffect, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAplikasiStore } from '@/stores/app/aplikasi'

/**
 * Composable untuk logika pelayanan ranap/Rawat Inap
 * Pattern ini diadapt dari useLayanan.js SIMRS-V3 namun disesuaikan
 * dengan struktur klinik (Quasar 2 / Vue 3 / Vite)
 *
 * Fungsi utama:
 * - Mengelola daftar menu pelayanan berdasarkan role user (nakes)
 * - Menyediakan state untuk dialog pelayanan fullscreen
 * - Filter menu berdasarkan kdgroupnakes dan hak akses
 * - Menyediakan referensi komponen halaman aktif
 */

export default function usePelayanan(pasien) {
  const auth = useAplikasiStore()
  const route = useRoute()

  // ===== DAFTAR MENU PELAYANAN =====
  // Setiap menu memiliki label, icon, nakes (role yang boleh), dan komponen async
  const menus = ref([
    {
      name: 'AnamnesisPage',
      label: 'Anamnesis',
      icon: 'icon-mat-medical_information',
      nakes: ['1', '2', '3'],
    },
    {
      name: 'PemeriksaanPage',
      label: 'Pemeriksaan',
      icon: 'icon-my-stethoscope',
      nakes: ['1', '2', '3'],
    },
    {
      name: 'PemeriksaanFisik',
      label: 'Pemeriksaan Fisik',
      icon: 'icon-mat-medical_services',
      nakes: ['1', '2', '3'],
    },
    {
      name: 'DiagTindPage',
      label: 'Diagnosa & Tindakan',
      icon: 'icon-mat-health_and_safety',
      nakes: ['1', '2', '3', '4', '5', '6'],
    },
    {
      name: 'Penunjang',
      label: 'Penunjang',
      icon: 'icon-mat-post_add',
      nakes: ['1', '2', '3'],
    },
    {
      name: 'Cppt',
      label: 'CPPT',
      icon: 'icon-fa-book-medical-solid',
      nakes: ['1', '2', '3', '4', '5', '6'],
    },
    {
      name: 'NurseNote',
      label: 'Nurse Note',
      icon: 'icon-mat-note_alt',
      nakes: ['2', '3'],
    },
    {
      name: 'AsesmenUlang',
      label: 'Asesmen Ulang',
      icon: 'icon-mat-layers',
      nakes: ['2', '3'],
    },
    {
      name: 'AsessmentPraBedah',
      label: 'Asessment Pembedahan',
      icon: 'icon-fa-book-medical-solid',
      nakes: ['1', '2', '3'],
    },
    {
      name: 'hais',
      label: 'HAIs',
      icon: 'icon-my-artboard',
      nakes: ['2', '3'],
    },
    {
      name: 'konsulspesialis',
      label: 'Konsul Spesialis',
      icon: 'icon-mat-textsms',
      nakes: ['1', '2', '3'],
    },
    {
      name: 'edukasi-page',
      label: 'Edukasi',
      icon: 'icon-mat-people_alt',
      nakes: ['1', '2', '3', '4', '5', '6', '', null],
    },
    {
      name: 'e-resep-page',
      label: 'EResep',
      icon: 'icon-mat-receipt',
      nakes: ['1'],
    },
    {
      name: 'rekonsiliasi-obat',
      label: 'Rekonsiliasi Obat',
      icon: 'medication',
      nakes: ['4'],
    },
    {
      name: 'inform-consent-page',
      label: 'Informed Consent',
      icon: 'icon-mat-app_registration',
      nakes: ['1', '2', '3'],
    },
    {
      name: 'discharge-planning-page',
      label: 'Discharge Planning',
      icon: 'icon-mat-send_time_extension',
      nakes: ['2', '3'],
    },
    {
      name: 'jasa-dan-konsul-page',
      label: 'Jaspel',
      icon: 'icon-mat-move_to_inbox',
      nakes: ['1', '2', '3'],
    },
    {
      name: 'upload-page',
      label: 'Upload Dokumen Luar',
      icon: 'icon-mat-cloud_upload',
      nakes: ['1', '2', '3', '4', '5', '6', 'rekammedik'],
    },
    {
      name: 'catatan-dan-dokumen',
      label: 'Catatan / Dokumen',
      icon: 'icon-my-file_sign',
      nakes: ['1', '2', '3', '4', '5', '6', 'mpp', 'rekammedik'],
    },
    {
      name: 'billing',
      label: 'Billing & Rekap',
      icon: 'icon-mat-receipt_long',
      nakes: ['1', '2', '3', '4', '5', '6', 'mpp', 'rekammedik'],
    },
    {
      name: 'mpp',
      label: 'Skrining MPP',
      icon: 'icon-fa-arrows-down-to-people-solid',
      nakes: ['2', '3'],
    },
    {
      name: 'mutasi',
      label: 'Mutasi Pasien',
      icon: 'icon-mat-transfer_within_a_station',
      nakes: ['2', '3'],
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

  watchEffect(() => {
    if (!pasien) {
      // Bisa disimpan ke store jika perlu
    }
  })

  onMounted(() => {
    if (isMppRoute.value) {
      const formMpp = filterredMenus.value.find((m) => m.name === 'mpp-page')
      menu.value = formMpp || filterredMenus.value[0]
    } else {
      menu.value = filterredMenus.value[0]
    }
  })

  function menuDiganti(val) {
    menu.value = val
  }

  // ===== RETURN =====
  return {
    menu,
    filterredMenus,
    nakes,
    isNakesValid,
    isMppRoute,
    isRekamMedikRoute,
    isAuditorRoute,
    menuDiganti,
  }
}
