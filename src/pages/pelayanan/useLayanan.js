import { computed, defineAsyncComponent, ref, shallowRef } from 'vue'
import { useAuthStore } from '@/stores/global/auth'

/**
 * Composable menu & kontrol akses modul Pelayanan Klinik Rawat Jalan (1 Poli).
 */
export default function useLayanan() {
  const auth = useAuthStore()

  const menus = [
    {
      name: 'AsesmenVitalPage',
      label: 'Asesmen & Tanda Vital',
      icon: 'monitor_heart',
      editableBy: ['admin', 'dokter', 'perawat'],
      comp: shallowRef(defineAsyncComponent(() => import('./comp/AsesmenVitalPage.vue'))),
    },
    {
      name: 'SoapFisikPage',
      label: 'SOAP & Pemeriksaan Fisik',
      icon: 'description',
      editableBy: ['admin', 'dokter'],
      comp: shallowRef(defineAsyncComponent(() => import('./comp/SoapFisikPage.vue'))),
    },
    {
      name: 'DiagnosaTindakanPage',
      label: 'Diagnosa & Tindakan',
      icon: 'medical_services',
      editableBy: ['admin', 'dokter', 'perawat'],
      comp: shallowRef(defineAsyncComponent(() => import('./comp/DiagnosaTindakanPage.vue'))),
    },
    {
      name: 'EresepPage',
      label: 'E-Resep',
      icon: 'medication',
      editableBy: ['admin', 'dokter'],
      comp: shallowRef(defineAsyncComponent(() => import('./comp/EresepPage.vue'))),
    },
    {
      name: 'OrderLabPage',
      label: 'Order Lab / Penunjang',
      icon: 'science',
      editableBy: ['admin', 'dokter', 'perawat'],
      comp: shallowRef(defineAsyncComponent(() => import('./comp/OrderLabPage.vue'))),
    },
    {
      name: 'TindakLanjutPage',
      label: 'Edukasi & Tindak Lanjut',
      icon: 'assignment_turned_in',
      editableBy: ['admin', 'dokter', 'perawat'],
      comp: shallowRef(defineAsyncComponent(() => import('./comp/TindakLanjutPage.vue'))),
    },
  ]

  const userRole = computed(() => {
    const raw =
      auth.user?.role ||
      auth.user?.profesi ||
      (auth.user?.username === 'sa' ? 'admin' : 'dokter')
    return String(raw).trim().toLowerCase()
  })

  const canFinishEncounter = computed(() => ['admin', 'dokter'].includes(userRole.value))

  const activeMenu = ref(menus[0])

  function setActiveMenu(item) {
    if (!item) return
    activeMenu.value = item
  }

  function resetActiveMenu() {
    activeMenu.value = menus[0]
  }

  function isMenuReadOnly(menuItem) {
    if (!menuItem?.editableBy) return false
    return !menuItem.editableBy.includes(userRole.value)
  }

  return {
    menus,
    userRole,
    canFinishEncounter,
    activeMenu,
    setActiveMenu,
    resetActiveMenu,
    isMenuReadOnly,
  }
}
