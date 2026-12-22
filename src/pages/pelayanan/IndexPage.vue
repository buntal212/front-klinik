<template>
  <q-page class="pelayanan-page q-pa-md bg-unik-bg">
    <!-- HEADER & FILTER PENGUNJUNG -->
    <q-card flat bordered class="q-mb-md">
      <q-card-section class="row items-center q-col-gutter-sm">
        <div class="col-12 col-md-4">
          <div class="text-h6 text-weight-bold text-primary">Pelayanan Pasien</div>
          <div class="text-caption text-unik-text-muted">
            Klik pasien untuk membuka layanan rawat jalan
          </div>
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <q-input
            v-model="searchQuery"
            dense
            outlined
            clearable
            placeholder="Cari nama / No. Reg..."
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
            aria-label="Muat ulang daftar kunjungan"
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
          :key="item.id"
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
              {{ item.patient_full_name || item.patient_name || '-' }}
            </q-item-label>
            <q-item-label caption class="row q-gutter-x-md">
              <span>No. RM: {{ item.medical_record_number || '-' }}</span>
              <span>No. Reg: {{ item.visit_number || '-' }}</span>
              <span v-if="item.poli?.nama_poli">Unit: {{ item.poli.nama_poli }}</span>
              <span v-if="item.practitioner?.name">Dokter: {{ item.practitioner.name }}</span>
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
                no-caps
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
      <div v-else-if="!pelayanan.isLoading" class="q-pa-xl text-center text-unik-text-muted">
        <q-icon name="inbox" size="48px" class="q-mb-sm" />
        <div>Tidak ada data kunjungan pasien</div>
      </div>
    </q-card>

    <!-- DIALOG PELAYANAN RAWAT JALAN FULLSCREEN -->
    <q-dialog
      v-model="dialogPelayanan"
      persistent
      maximized
      transition-show="slide-left"
      transition-hide="slide-right"
      @hide="onDialogHide"
    >
      <q-card square flat class="full-height">
        <q-layout view="lHr Lpr lFf" container class="full-height">
          <q-header elevated class="bg-primary">
            <HeaderLayout
              :visit="visitDetail"
              :finishing="pelayanan.isSaving"
              :can-finish="canFinishEncounter"
              @toggle-left-drawer="drawerLeft = !drawerLeft"
              @toggle-right-drawer="drawerRight = !drawerRight"
              @finish-encounter="onFinishEncounter"
              @close="dialogPelayanan = false"
            />
          </q-header>

          <q-drawer v-model="drawerLeft" bordered show-if-above :width="250" :breakpoint="700">
            <LeftDrawer
              :visit="visitDetail"
              :menus="menus"
              :active-menu="activeMenu"
              :is-menu-read-only="isMenuReadOnly"
              @click-menu="setActiveMenu"
              @history-pasien="drawerRight = true"
            />
          </q-drawer>

          <q-drawer
            v-model="drawerRight"
            side="right"
            overlay
            bordered
            :width="rightDrawerWidth"
            :breakpoint="500"
          >
            <RightDrawer :visit="visitDetail" @close="drawerRight = false" />
          </q-drawer>

          <q-page-container class="bg-unik-bg">
            <q-page class="q-pa-md">
              <div v-if="pelayanan.isDetailLoading" class="flex flex-center q-pa-xl">
                <q-spinner-dots color="primary" size="42px" />
              </div>
              <component
                v-else
                :is="activeMenu?.comp"
                :key="`${visitDetail?.id}-${activeMenu?.name}`"
                :visit="visitDetail"
                :readonly="isActiveMenuReadOnly"
                :saving="pelayanan.isSaving"
              />
            </q-page>
          </q-page-container>
        </q-layout>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { usePelayananStore } from '@/stores/pelayanan/pelayanan'
import { notifyErrorFrom, notifySuccess } from '@/utils/notify'
import HeaderLayout from './layoutcomp/HeaderLayout.vue'
import LeftDrawer from './layoutcomp/LeftDrawer.vue'
import RightDrawer from './layoutcomp/RightDrawer.vue'
import useLayanan from './useLayanan'

const $q = useQuasar()
const pelayanan = usePelayananStore()
const {
  menus,
  canFinishEncounter,
  activeMenu,
  setActiveMenu,
  resetActiveMenu,
  isMenuReadOnly,
} = useLayanan()

const dialogPelayanan = ref(false)
const drawerLeft = ref(false)
const drawerRight = ref(false)
const selectedVisitSummary = ref(null)
const searchQuery = ref('')
const statusFilter = ref('')

const statusOptions = [
  { label: 'Semua Status', value: '' },
  { label: 'Terjadwal', value: 'planned' },
  { label: 'Tiba', value: 'arrived' },
  { label: 'Sedang Dilayani', value: 'in-progress' },
  { label: 'Selesai', value: 'finished' },
]

const visitDetail = computed(() => pelayanan.detail || selectedVisitSummary.value)
const isActiveMenuReadOnly = computed(() => isMenuReadOnly(activeMenu.value))
const rightDrawerWidth = computed(() => Math.min(420, window.innerWidth))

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

function loadVisits(reset = true) {
  pelayanan.fetchVisits({
    reset,
    search: searchQuery.value,
    encounter_status: statusFilter.value,
  })
}

async function bukaPelayanan(item) {
  selectedVisitSummary.value = item
  pelayanan.detail = null
  resetActiveMenu()
  drawerRight.value = false
  dialogPelayanan.value = true

  try {
    await pelayanan.fetchDetail(item.id)
  } catch (error) {
    notifyErrorFrom(error, 'Detail kunjungan gagal dimuat.')
  }
}

function onDialogHide() {
  drawerRight.value = false
  selectedVisitSummary.value = null
  pelayanan.detail = null
}

function onFinishEncounter() {
  const id = visitDetail.value?.id
  if (!id) return

  $q.dialog({
    title: 'Selesaikan Layanan',
    message: 'Apakah Anda yakin ingin menyelesaikan layanan kunjungan ini?',
    cancel: { flat: true, label: 'Batal' },
    ok: { unelevated: true, color: 'positive', label: 'Selesaikan' },
    persistent: true,
  }).onOk(async () => {
    try {
      await pelayanan.updateStatus(id, 'finished')
      notifySuccess('Pelayanan pasien berhasil diselesaikan.')
    } catch (error) {
      notifyErrorFrom(error, 'Gagal menyelesaikan pelayanan.')
    }
  })
}

onMounted(() => {
  loadVisits(true)
})
</script>
