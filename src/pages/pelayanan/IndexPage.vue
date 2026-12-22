<template>
  <q-page class="unik-page">
    <div class="unik-page-container">
      <q-breadcrumbs class="unik-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Pelayanan" />
      </q-breadcrumbs>

      <div class="pelayanan-header">
        <div>
          <h1 class="unik-page-title">Pelayanan Pasien</h1>
          <p class="unik-page-subtitle">Klik pasien untuk membuka layanan rawat jalan.</p>
        </div>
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

      <!-- FILTER PENGUNJUNG -->
      <q-card flat bordered class="unik-card q-mb-md">
        <q-card-section class="row items-center q-col-gutter-md">
          <div class="col-12 col-sm-7 col-md-8">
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
          <div class="col-12 col-sm-5 col-md-4">
            <q-select
              behavior="menu"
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
        </q-card-section>
      </q-card>

      <!-- DAFTAR PASIEN / KUNJUNGAN -->
      <q-card flat bordered class="unik-card">
        <q-linear-progress v-if="pelayanan.isLoading" indeterminate color="primary" />

        <q-banner v-if="pelayanan.error" class="unik-alert-error q-ma-md" rounded>
          <template #avatar>
            <q-icon name="error_outline" color="negative" />
          </template>
          {{ pelayanan.error }}
          <template #action>
            <q-btn flat no-caps color="negative" label="Coba Lagi" @click="loadVisits(true)" />
          </template>
        </q-banner>

        <q-list v-if="pelayanan.items.length" separator>
          <q-item
            v-for="item in pelayanan.items"
            :key="item.id"
            clickable
            v-ripple
            class="q-py-md pelayanan-item"
            @click="bukaPelayanan(item)"
          >
            <q-item-section avatar>
              <q-avatar color="unik-action-soft" text-color="primary" icon="person" />
            </q-item-section>
            <q-item-section>
              <q-item-label class="text-weight-bold text-subtitle1 text-unik-text">
                {{ item.patient_full_name || item.patient_name || '-' }}
              </q-item-label>
              <q-item-label caption class="row q-gutter-x-md text-unik-text-muted">
                <span>No. RM: {{ item.medical_record_number || '-' }}</span>
                <span>No. Reg: {{ item.visit_number || '-' }}</span>
                <span v-if="item.poli?.nama_poli">Unit: {{ item.poli.nama_poli }}</span>
                <span v-if="item.practitioner?.name">Dokter: {{ item.practitioner.name }}</span>
              </q-item-label>
            </q-item-section>
            <q-item-section side class="pelayanan-item__side">
              <div class="row items-center q-gutter-sm no-wrap">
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

        <div
          v-else-if="!pelayanan.isLoading && !pelayanan.error"
          class="q-pa-xl text-center text-unik-text-muted"
        >
          <q-icon name="inbox" size="48px" color="unik-text-faint" class="q-mb-sm" />
          <div>Tidak ada data kunjungan pasien</div>
        </div>

        <template v-if="pelayanan.hasMore">
          <q-separator />
          <div class="row justify-center q-pa-md">
            <q-btn
              outline
              no-caps
              color="primary"
              icon="expand_more"
              label="Muat Lebih Banyak"
              :loading="pelayanan.isLoadingMore"
              @click="loadVisits(false)"
            />
          </div>
        </template>
      </q-card>
    </div>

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
              @click-menu="onSelectMenu"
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
const { menus, canFinishEncounter, activeMenu, setActiveMenu, resetActiveMenu, isMenuReadOnly } =
  useLayanan()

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
const rightDrawerWidth = computed(() => Math.min(420, $q.screen.width))

function statusBadgeColor(status) {
  const map = {
    planned: 'unik-text-muted',
    arrived: 'warning',
    'in-progress': 'primary',
    finished: 'positive',
  }
  return map[status] || 'unik-text-muted'
}

function onSelectMenu(item) {
  setActiveMenu(item)
  if ($q.screen.width < 700) {
    drawerLeft.value = false
  }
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

<style scoped lang="scss">
.pelayanan-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

@media (max-width: 600px) {
  .pelayanan-item {
    flex-wrap: wrap;
    gap: 10px;
  }

  .pelayanan-item__side {
    width: 100%;
    padding-left: 56px;
  }
}
</style>
