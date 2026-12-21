<template>
  <q-page class="pelayanan-page q-pa-md bg-grey-2">
    <!-- HEADER & FILTER PENGUNJUNG -->
    <q-card flat bordered class="q-mb-md">
      <q-card-section class="row items-center q-col-gutter-sm">
        <div class="col-12 col-md-4">
          <div class="text-h6 text-weight-bold text-primary">Pelayanan Pasien</div>
          <div class="text-caption text-grey-7">Klik pasien untuk membuka layanan klinis</div>
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <q-input
            v-model="searchQuery"
            dense
            outlined
            clearable
            placeholder="Cari nama / No. RM / No. Reg..."
            debounce="400"
            @update:model-value="loadVisits(true)"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>
        <div class="col-8 col-sm-4 col-md-3">
          <q-select
            v-model="statusFilter"
            dense
            outlined
            emit-value
            map-options
            :options="statusOptions"
            label="Status"
            @update:model-value="loadVisits(true)"
          />
        </div>
        <div class="col-4 col-sm-2 col-md-1 text-right">
          <q-btn
            flat
            round
            color="primary"
            icon="refresh"
            :loading="pelayanan.isLoading"
            @click="loadVisits(true)"
          >
            <q-tooltip>Refresh</q-tooltip>
          </q-btn>
        </div>
      </q-card-section>
    </q-card>

    <!-- DAFTAR PASIEN / KUNJUNGAN -->
    <q-card flat bordered>
      <q-linear-progress v-if="pelayanan.isLoading" indeterminate color="primary" />
      <q-list v-if="pelayanan.items.length" separator>
        <q-item
          v-for="item in pelayanan.items"
          :key="item.noreg || item.id"
          clickable
          v-ripple
          class="q-py-md"
          @click="bukaPelayanan(item)"
        >
          <q-item-section avatar>
            <q-avatar color="primary" text-color="white" icon="person" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-weight-bold text-subtitle1">
              {{ item.patient_name || item.patient?.name || item.nama || '-' }}
            </q-item-label>
            <q-item-label caption class="row q-gutter-x-md">
              <span>No. RM: {{ item.patient?.medical_record_number || item.norm || '-' }}</span>
              <span>No. Reg: {{ item.visit_number || item.noreg || '-' }}</span>
              <span v-if="item.poli?.nama_poli || item.poli">Unit: {{ item.poli?.nama_poli || item.poli }}</span>
            </q-item-label>
          </q-item-section>
          <q-item-section side>
            <div class="row items-center q-gutter-sm">
              <q-badge
                :color="statusBadgeColor(item.encounter_status)"
                :label="statusBadgeLabel(item.encounter_status)"
              />
              <q-btn
                unelevated
                dense
                color="primary"
                label="Layani"
                icon="medical_services"
                class="q-px-sm"
                @click.stop="bukaPelayanan(item)"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
      <div v-else-if="!pelayanan.isLoading" class="q-pa-xl text-center text-grey-6">
        <q-icon name="inbox" size="48px" class="q-mb-sm" />
        <div>Tidak ada data kunjungan pasien</div>
      </div>
    </q-card>

    <q-dialog v-model="dialogPelayanan" ref="refDialog" persistent :maximized="true" transition-show="slide-left" transition-hide="slide-right"
      @show="onShow" @hide="onHide">
      <q-card square flat class="container-no-header">
        <q-layout view="lHr Lpr lFf" container class="shadow-2 rounded-borders z-top">
          <q-header elevated class="bg-primary">
            <HeaderLayout :pasien="pasienData" @toggle-left-drawer="() => drawer = !drawer" />
          </q-header>

          <!-- LEFT DRAWER ======================================================================================-->
          <q-drawer v-model="drawer" elevated bordered show-if-above :width="230">
            <LeftDrawer :key="pasienData?.noreg" :pasien="pasienData" :menus="filterredMenus" :menu="menu"
              @click-menu="(val) => menuDiganti(val)" @history-pasien="historyPasien" @log-activity="logActivity" />
          </q-drawer>

          <!-- RIGHT DRAWER ======================================================================================-->
          <q-drawer v-model="drawerRight" side="right" show-if-above overlay bordered :width="845" :breakpoint="500" class="overflow-hidden">
            <RightDrawer :key="`${pasienData?.noreg}-${drawerRight}`" :pasien="pasienData" @close="drawerRight = false" />
          </q-drawer>

          <!-- LOG ACTIVITY DRAWER ===============================================================================-->
          <q-drawer v-model="drawerLog" side="right" show-if-above overlay bordered :width="drawerLogWidth" :breakpoint="500">
            <LogActivityDrawer :key="pasienData?.noreg" :pasien="pasienData" @close="drawerLog = false" />
          </q-drawer>

          <!-- CONTAINER ============================================================================================-->
          <q-page-container>
            <q-page class="contain bg-grey-3">

              <div v-if="loading" class="flex flex-center q-pa-xl">
                <q-spinner-dots color="primary" size="40px" />
              </div>
              <div v-else class="fit relative-position">
                <div v-if="pasienData?.status === '1' && !isReadOnlyUser"
                  class="column full-height flex-center absolute-center z-top full-width scroll"
                  style="background-color: black; opacity: .8;">
                  <TerimaPasien :key="pasienData" :pasien="pasienData" :store="store" @simpan="onSimpanTerima" @batal="onBatalTerima" />
                </div>
                <div v-else-if="(pasienData?.dokter === '' || pasienData?.dokter === null) && !isReadOnlyUser"
                  class="column full-height flex-center absolute-center z-top full-width"
                  style="background-color: black; opacity: .9;">
                  <div class="text-white">
                    Maaf, DPJP Pasien Ini Belum Ada ... Harap Input DPJP Terlebih dahulu
                  </div>
                </div>
                <div v-else-if="(pasienData?.kd_jeniskasus === '' || pasienData?.kd_jeniskasus === null) && !isReadOnlyUser"
                  class="column full-height flex-center absolute-center z-top full-width"
                  style="background-color: black; opacity: .9;">
                  <div class="text-white">
                    MAAF, HARAP TENTUKAN DAHULU JENIS KASUS PASIEN
                  </div>
                </div>
                <component v-else :is="menu?.comp" :key="pasienData?.noreg" :pasien="pasienData" :kasus="store?.jnsKasusPasien"
                  :nakes="nakes" depo="rnp" :is-locked="isReadOnlyUser" />
              </div>

              <!-- Floating Notification Pojok Kanan Bawah (Sementara & Bisa Di-close) -->
              <transition name="fade-notif">
                <div
                  v-if="showReadOnlyNotf"
                  class="floating-read-only-notif shadow-5 q-pa-sm rounded-borders no-print"
                >
                  <div class="row items-center no-wrap q-gutter-x-sm">
                    <q-avatar size="32px" color="amber-2" text-color="dark" icon="lock" />
                    <div class="column">
                      <div class="text-weight-bold text-negative f-12">
                        MODE HANYA LIHAT (READ-ONLY)
                      </div>
                      <div class="text-caption text-grey-8 f-11" style="max-width: 320px; line-height: 1.2;">
                        <span v-if="isSa">
                          Akun Programmer (SA). Mode simpan default MATI. Aktifkan switch di header kanan jika ingin simpan.
                        </span>
                        <span v-else-if="isMppRoute">
                          Akses MPP (Manajer Pelayanan Pasien). Seluruh menu klinis ranap dalam mode Hanya Lihat (Read-Only), kecuali FORM MPP.
                        </span>
                        <span v-else-if="isRekamMedikRoute">
                          Akses Rekam Medis. Seluruh berkas rekam medis ranap dalam mode Hanya Lihat (Read-Only).
                        </span>
                        <span v-else-if="isAuditorRoute">
                          Akses Auditor. Seluruh berkas rekam medis ranap dalam mode Hanya Lihat (Read-Only).
                        </span>
                        <span v-else>
                          Akun bukan Tenaga Kesehatan 1-6. Tombol simpan, ubah, dan hapus dinonaktifkan.
                        </span>
                      </div>
                    </div>
                    <q-btn flat round dense size="sm" icon="close" color="grey-7" @click="showReadOnlyNotf = false">
                      <q-tooltip class="bg-dark text-white">Tutup Notifikasi</q-tooltip>
                    </q-btn>
                  </div>
                </div>
              </transition>
            </q-page>
          </q-page-container>
        </q-layout>
      </q-card>

      <!-- DIALOG PERINGATAN NILAI KRITIS LABORATORIUM -->
      <DialogLabKritis
        v-model="dialogLabKritisOpen"
        :pasien="pasienData"
        :critical-items="criticalLabItems"
        :time-info="criticalTimeInfo"
        @buka-konsul="onBukaKonsulDariDialog"
        @buka-penunjang="onBukaPenunjangDariDialog"
      />
    </q-dialog>
  </q-page>
</template>

<script setup>
// eslint-disable-next-line no-unused-vars
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, provide, ref, shallowRef, watch, watchEffect } from 'vue'

import { usePelayananStore } from '@/stores/pelayanan/pelayanan'
import useLayanan from './useLayanan'
const TerimaPasien = defineAsyncComponent(() => import('./components/TerimaPasien.vue'))
const HeaderLayout = defineAsyncComponent(() => import('./layoutcomp/HeaderLayout.vue'))
const LeftDrawer = defineAsyncComponent(() => import('./layoutcomp/LeftDrawer.vue'))
const RightDrawer = defineAsyncComponent(() => import('./layoutcomp/RightDrawer.vue'))
const LogActivityDrawer = defineAsyncComponent(() => import('./layoutcomp/LogActivityDrawer.vue'))
const DialogLabKritis = defineAsyncComponent(() => import('./components/DialogLabKritis.vue'))

const pelayanan = usePelayananStore()
// auth removed - useLayanan store handles authentication

const drawer = ref(false)
const drawerRight = ref(false)
const drawerLog = ref(false)
const drawerLogWidth = computed(() => {
  return window.innerWidth * 0.9
})

const props = defineProps({
  pasien: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const { auth, filterredMenus, menu, store, nakes, isNakesValid, isMppRoute, isRekamMedikRoute, isAuditorRoute, menuDiganti } = useLayanan(props.pasien)

const dialogPelayanan = ref(false)
const selectedPasien = ref(null)
const searchQuery = ref('')
const statusFilter = ref('')
const statusOptions = [
  { label: 'Semua Status', value: '' },
  { label: 'Terjadwal', value: 'planned' },
  { label: 'Tiba', value: 'arrived' },
  { label: 'Sedang Dilayani', value: 'in-progress' },
  { label: 'Selesai', value: 'finished' },
]

function statusBadgeColor(status) {
  const map = {
    planned: 'grey-7',
    arrived: 'orange',
    'in-progress': 'primary',
    finished: 'positive',
  }
  return map[status] || 'grey-6'
}

function statusBadgeLabel(status) {
  const map = {
    planned: 'Terjadwal',
    arrived: 'Tiba',
    'in-progress': 'Dilayani',
    finished: 'Selesai',
  }
  return map[status] || status || '-'
}

const pasienData = computed(() => props.pasien || selectedPasien.value)

function loadVisits(reset = true) {
  pelayanan.fetchVisits({
    reset,
    search: searchQuery.value,
    encounter_status: statusFilter.value,
  })
}

function bukaPelayanan(item) {
  selectedPasien.value = item
  dialogPelayanan.value = true
}

function historyPasien() {
  drawerRight.value = !drawerRight.value
}

function logActivity() {
  drawerLog.value = !drawerLog.value
}

onMounted(() => {
  loadVisits(true)
})

const isSa = computed(() => auth?.user?.username === 'sa')

const isMppForm = computed(() => {
  return menu.value?.name === 'mpp-page' || menu.value?.mpp === true || menu.value?.name === 'mpp'
})

const isReadOnlyUser = computed(() => {
  // 1. Khusus user 'sa' (Programmer): default hanya lihat, kecuali mode simpan diaktifkan
  if (isSa.value) {
    return !store.saEditMode
  }

  // 2. Khusus di rute MPP:
  // Petugas MPP di DB kdgroupnakes = '2' (perawat), tapi di ranap hanya bisa lihat (Read-Only)
  // TERKECUALI Form Mereka sendiri (FORM MPP) mereka bisa simpan!
  if (isMppRoute.value) {
    if (isMppForm.value) {
      return false // BISA SIMPAN DI FORM MPP!
    }
    return true // READ-ONLY untuk menu ranap lainnya
  }

  // 3. Khusus di rute Rekam Medik & Auditor:
  if (isRekamMedikRoute.value || isAuditorRoute.value) {
    return true // READ-ONLY untuk seluruh rekam medis ranap
  }

  // 4. User reguler ranap: hanya nakes 1..6 yang bisa simpan/edit
  return !isNakesValid.value
})

provide('isReadOnlyRanap', isReadOnlyUser)

const contentContainerRef = ref(null)
let lockObserver = null

const showReadOnlyNotf = ref(false)
let readOnlyNotifTimer = null

function triggerReadOnlyNotif() {
  if (!isReadOnlyUser.value) {
    showReadOnlyNotf.value = false
    return
  }
  showReadOnlyNotf.value = true
  if (readOnlyNotifTimer) clearTimeout(readOnlyNotifTimer)
  // Otomatis hilang sendiri setelah 5 detik
  readOnlyNotifTimer = setTimeout(() => {
    showReadOnlyNotf.value = false
  }, 5000)
}

function applyLockToElements(container) {
  if (!container || !isReadOnlyUser.value) return

  const btns = container.querySelectorAll('button, .q-btn')
  btns.forEach(btn => {
    // Pengecualian: tombol tab, pagination, close, atau print
    if (
      btn.classList.contains('q-tab') ||
      btn.closest('.q-tabs') ||
      btn.closest('.q-pagination') ||
      btn.classList.contains('close-btn') ||
      btn.querySelector('.icon-mat-print') ||
      btn.classList.contains('btn-print')
    ) {
      return
    }

    const isSubmit = btn.getAttribute('type') === 'submit'
    const hasSaveIcon = btn.querySelector('.icon-mat-save, [class*="save"]')
    const hasDeleteIcon = btn.querySelector('.icon-mat-delete, [class*="delete"], [class*="trash"]')
    const hasEditIcon = btn.querySelector('.icon-mat-edit, [class*="edit"]')
    const hasAddIcon = btn.querySelector('.icon-mat-add, .icon-mat-post_add')

    const text = (btn.textContent || '').trim().toLowerCase()
    const actionWords = ['simpan', 'save', 'update', 'hapus', 'delete', 'tambah', 'batal', 'reset']
    const hasActionText = actionWords.some(w => text.startsWith(w) || text === w)

    if (isSubmit || hasSaveIcon || hasDeleteIcon || hasEditIcon || hasAddIcon || hasActionText) {
      btn.style.setProperty('display', 'none', 'important')
      btn.style.setProperty('pointer-events', 'none', 'important')
    }
  })

  // Sembunyikan elemen ikon delete/trash murni (misal q-icon dengan @click)
  const delIcons = container.querySelectorAll('.icon-mat-delete, .icon-mat-delete_forever, .icon-mat-delete_outline, .icon-mat-delete_sweep, .q-icon[name*="delete"], .q-icon[name*="trash"], [class*="delete"].cursor-pointer')
  delIcons.forEach(icon => {
    icon.style.setProperty('display', 'none', 'important')
    icon.style.setProperty('pointer-events', 'none', 'important')
  })
}

function startLockObserver() {
  if (!isReadOnlyUser.value || !contentContainerRef.value) return
  applyLockToElements(contentContainerRef.value)

  if (lockObserver) lockObserver.disconnect()
  lockObserver = new MutationObserver(() => {
    if (contentContainerRef.value && isReadOnlyUser.value) {
      applyLockToElements(contentContainerRef.value)
    }
  })

  lockObserver.observe(contentContainerRef.value, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'disabled']
  })
}

onMounted(() => {
  if (isReadOnlyUser.value) {
    nextTick(() => {
      startLockObserver()
      triggerReadOnlyNotif()
    })
  }
})

watch(() => isReadOnlyUser.value, (newVal) => {
  if (newVal) {
    nextTick(() => {
      startLockObserver()
      triggerReadOnlyNotif()
    })
  } else {
    showReadOnlyNotf.value = false
    if (lockObserver) {
      lockObserver.disconnect()
    }
  }
})

watch(() => menu.value, () => {
  if (isReadOnlyUser.value) {
    nextTick(() => {
      if (contentContainerRef.value) {
        applyLockToElements(contentContainerRef.value)
      }
    })
    const delays = [50, 150, 300, 600, 1000]
    delays.forEach(d => {
      setTimeout(() => {
        if (contentContainerRef.value && isReadOnlyUser.value) {
          applyLockToElements(contentContainerRef.value)
        }
      }, d)
    })
  }
})

onBeforeUnmount(() => {
  if (lockObserver) {
    lockObserver.disconnect()
  }
})

const emit = defineEmits(['layanan-closed'])

const dialogLabKritisOpen = ref(false)

// Hitung data hasil lab kritis (L / H)
const criticalLabItems = computed(() => {
  const items = []
  const laborats = props.pasien?.laborats ?? []

  laborats.forEach(order => {
    const details = order.details ?? []
    details.forEach(d => {
      const flag = String(d.rs27 || '').trim().toUpperCase()
      if (flag === 'L' || flag === 'H' || flag === 'LL' || flag === 'HH' || flag.includes('KRITIS')) {
        const waktuHasil = d.rs29 || d.rs3 || order.tgl_order || order.tgl_permintaan
        let parsedDate = null
        if (waktuHasil) {
          parsedDate = new Date(waktuHasil.replace(/-/g, '/'))
        }

        let timeAgo = ''
        if (parsedDate && !isNaN(parsedDate.getTime())) {
          const now = new Date()
          const diffMin = Math.max(0, Math.floor((now - parsedDate) / (1000 * 60)))
          const diffHr = Math.floor(diffMin / 60)
          if (diffMin < 60) {
            timeAgo = `${diffMin} mnt lalu`
          } else if (diffHr < 24) {
            timeAgo = `${diffHr} jam ${diffMin % 60} mnt lalu`
          } else {
            timeAgo = `${Math.floor(diffHr / 24)} hari lalu`
          }
        }

        items.push({
          nota: order.nota,
          pemeriksaan: d.pemeriksaanlab?.rs2 || d.rs4 || 'Pemeriksaan Lab',
          hasil: d.rs21,
          flag: flag,
          satuan: d.pemeriksaanlab?.satuan || '',
          nilaiNormal: d.pemeriksaanlab?.nilainormal || '',
          waktuHasil: waktuHasil,
          waktuHasilParsed: parsedDate,
          timeAgo
        })
      }
    })
  })

  // Periksa juga laboratold jika ada
  const laboratold = props.pasien?.laboratold ?? []
  laboratold.forEach(d => {
    const flag = String(d.rs27 || '').trim().toUpperCase()
    if (flag === 'L' || flag === 'H' || flag === 'LL' || flag === 'HH' || flag.includes('KRITIS')) {
      const already = items.some(it => it.nota === d.rs2 && it.pemeriksaan === (d.pemeriksaanlab?.rs2 || d.rs4))
      if (!already) {
        const waktuHasil = d.rs29 || d.rs3
        let parsedDate = null
        if (waktuHasil) {
          parsedDate = new Date(waktuHasil.replace(/-/g, '/'))
        }

        let timeAgo = ''
        if (parsedDate && !isNaN(parsedDate.getTime())) {
          const now = new Date()
          const diffMin = Math.max(0, Math.floor((now - parsedDate) / (1000 * 60)))
          const diffHr = Math.floor(diffMin / 60)
          if (diffMin < 60) {
            timeAgo = `${diffMin} mnt lalu`
          } else if (diffHr < 24) {
            timeAgo = `${diffHr} jam ${diffMin % 60} mnt lalu`
          } else {
            timeAgo = `${Math.floor(diffHr / 24)} hari lalu`
          }
        }

        items.push({
          nota: d.rs2,
          pemeriksaan: d.pemeriksaanlab?.rs2 || d.rs4 || 'Pemeriksaan Lab',
          hasil: d.rs21,
          flag: flag,
          satuan: d.pemeriksaanlab?.satuan || '',
          nilaiNormal: d.pemeriksaanlab?.nilainormal || '',
          waktuHasil: waktuHasil,
          waktuHasilParsed: parsedDate,
          timeAgo
        })
      }
    }
  })

  // Urutkan paling baru
  items.sort((a, b) => {
    const timeA = a.waktuHasilParsed ? a.waktuHasilParsed.getTime() : 0
    const timeB = b.waktuHasilParsed ? b.waktuHasilParsed.getTime() : 0
    return timeB - timeA
  })

  return items
})

const criticalTimeInfo = computed(() => {
  if (!criticalLabItems.value.length) {
    return {
      minutes: 0,
      hours: 0,
      text: '-',
      isOverdue: false,
      remaining: 0,
      latestTime: '-'
    }
  }

  const latest = criticalLabItems.value[0]
  if (!latest.waktuHasilParsed || isNaN(latest.waktuHasilParsed.getTime())) {
    return {
      minutes: 0,
      hours: 0,
      text: latest.waktuHasil || '-',
      isOverdue: false,
      remaining: 0,
      latestTime: latest.waktuHasil || '-'
    }
  }

  const now = new Date()
  const diffMs = now - latest.waktuHasilParsed
  const diffMinutes = Math.max(0, Math.floor(diffMs / (1000 * 60)))
  const diffHours = Math.floor(diffMinutes / 60)
  const remMinutes = diffMinutes % 60

  let text = `${diffMinutes} Menit yang lalu`
  if (diffHours > 0 && diffHours < 24) {
    text = `${diffHours} Jam ${remMinutes} Menit yang lalu`
  } else if (diffHours >= 24) {
    const days = Math.floor(diffHours / 24)
    text = `${days} Hari ${diffHours % 24} Jam yang lalu`
  }

  const isOverdue = diffMinutes > 30
  const remaining = Math.max(0, 30 - diffMinutes)

  return {
    minutes: diffMinutes,
    hours: diffHours,
    text,
    isOverdue,
    remaining,
    latestTime: latest.waktuHasil
  }
})



function onBatalTerima() {
  showReadOnlyNotf.value = false
}

function onSimpanTerima(payload) {
  try {
    const data = payload?.pasien ?? payload
    const pasienBaru = {
      ...(props.pasien ?? {}),
      noreg: data?.noreg ?? props.pasien?.noreg,
      nama: data?.nama ?? props.pasien?.nama,
      jenis_kelamin: data?.jenis_kelamin ?? props.pasien?.jenis_kelamin,
      tanggal_lahir: data?.tanggal_lahir ?? props.pasien?.tanggal_lahir,
      usia_tampil: data?.usia_tampil ?? props.pasien?.usia_tampil,
      kd_jeniskasus: data?.kd_jeniskasus ?? props.pasien?.kd_jeniskasus,
      dokter: data?.dokter ?? props.pasien?.dokter,
      jaminan: data?.jaminan ?? props.pasien?.jaminan,
      keluhan_utama: data?.keluhan_utama ?? props.pasien?.keluhan_utama ?? '',
      ihs_number: data?.ihs_number ?? props.pasien?.ihs_number ?? '',
    }
    if (props.store?.updatePasien) {
      props.store.updatePasien(pasienBaru)
    } else {
      // Fallback: simpan ke store pelayanan detail
      store.detail = pasienBaru
    }
  } catch (e) {
    // tipe error diterima, jangan crash UI
    console.error('Gagal simpan terima pasien:', e)
  }
}

function onBukaKonsulDariDialog() {
  const targetMenu = filterredMenus.value.find(m => m.name === 'konsulspesialis')
  if (targetMenu) {
    menuDiganti(targetMenu)
  }
}

function onBukaPenunjangDariDialog() {
  const targetMenu = filterredMenus.value.find(m => m.name === 'Penunjang')
  if (targetMenu) {
    menuDiganti(targetMenu)
  }
}

const onShow = () => {
  triggerReadOnlyNotif()
  if (isReadOnlyUser.value) {
    nextTick(() => {
      startLockObserver()
    })
  }
  if (props.pasien?.noreg) {
    Promise.all([
      pelayanan.fetchDetail(props.pasien?.id ?? null)
    ])
  }
}

watch(
  () => props.pasien?.noreg,
  (newNoreg) => {
    if (newNoreg && props.pasien) {
      // anamnesis data fetching removed - using pelayanan store only
    }
  }
)

function onHide() {
  emit('layanan-closed')
}
</script>

<style lang="scss">
.contain {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 50px);
  overflow: hidden;
}

.close-btn {
  width: 25px;
  // height: 64px;
  cursor: pointer;
  background-repeat: no-repeat;
  background-size: cover;
  background-position: 50%;
  position: absolute;
  right: 0;
  z-index: 100000;
  top: 50%;
  margin-top: -10px;
  border-top-left-radius: 10px;
  border-bottom-left-radius: 10px;

  .vertical-xxx {
    // writing-mode:tb-rl;
    // -webkit-transform:rotate(180deg);
    // -moz-transform:rotate(180deg);
    // -o-transform: rotate(180deg);
    // -ms-transform:rotate(180deg);
    // transform: rotate(180deg);
    // white-space:nowrap;
    writing-mode: vertical-lr;
    text-orientation: upright;
  }
}

</style>
