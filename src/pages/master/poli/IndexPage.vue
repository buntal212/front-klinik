<template>
  <q-page class="poli-page">
    <div class="poli-container">
      <q-breadcrumbs class="poli-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Master" to="/menu/master" />
        <q-breadcrumbs-el label="Poli" />
      </q-breadcrumbs>

      <div class="poli-header">
        <div>
          <h1>Master Poli</h1>
          <p>Kelola daftar poliklinik, kode BPJS, kode SATUSEHAT, dan status layanan.</p>
        </div>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          label="Tambah Poli"
          @click="openCreate"
        />
      </div>

      <div class="row q-col-gutter-md q-mb-lg">
        <div v-for="card in summaryCards" :key="card.label" class="col-12 col-sm-4">
          <q-card flat bordered class="summary-card">
            <q-card-section class="row items-center justify-between no-wrap">
              <div>
                <div class="summary-label">{{ card.label }}</div>
                <div class="summary-value">{{ card.value ?? 0 }}</div>
              </div>
              <div class="summary-icon" :style="{ background: card.bg, color: card.color }">
                <q-icon :name="card.icon" size="24px" />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-card flat bordered class="filter-card q-mb-md">
        <q-card-section class="row q-col-gutter-sm items-center">
          <div class="col-12 col-md-8">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              label="Cari nama poli, kode poli, atau kode BPJS"
              @update:model-value="reloadList"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="filters.is_active"
              outlined
              dense
              emit-value
              map-options
              :options="statusFilterOptions"
              label="Status"
              @update:model-value="reloadList"
            />
          </div>
        </q-card-section>
      </q-card>

      <ListPoli
        :items="poliStore.items"
        :is-loading="poliStore.isLoading"
        :is-loading-more="poliStore.isLoadingMore"
        :has-more="poliStore.hasMore"
        :error="poliStore.error"
        :has-active-filters="hasActiveFilters"
        @load-more="loadMore"
        @retry="reloadList"
        @reset-filters="resetFilters"
        @create="openCreate"
        @edit="openEdit"
        @toggle-status="askToggleStatus"
      />
    </div>

    <FormPoli
      v-model="formOpen"
      :poli-id="editingId"
      :filters="cleanFilters"
      @saved="onFormSaved"
    />

    <q-dialog v-model="statusDialog.open">
      <q-card style="width: 100%; max-width: 400px; border-radius: 14px">
        <q-card-section class="text-h6 text-weight-bold">
          {{ statusDialog.poli?.is_active ? 'Nonaktifkan Poli' : 'Aktifkan Poli' }}
        </q-card-section>
        <q-card-section class="text-body2 text-grey-8">
          {{
            statusDialog.poli?.is_active
              ? `Yakin ingin menonaktifkan "${statusDialog.poli?.nama_poli}" (${statusDialog.poli?.kode_poli})?`
              : `Aktifkan kembali "${statusDialog.poli?.nama_poli}" (${statusDialog.poli?.kode_poli})?`
          }}
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            :color="statusDialog.poli?.is_active ? 'warning' : 'positive'"
            unelevated
            no-caps
            :label="statusDialog.poli?.is_active ? 'Nonaktifkan' : 'Aktifkan'"
            :loading="statusLoading"
            @click="confirmToggleStatus"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { usePoliStore } from '@/stores/master/poli'
import ListPoli from './comp/ListPoli.vue'
import FormPoli from './comp/FormPoli.vue'

const $q = useQuasar()
const poliStore = usePoliStore()

const filters = reactive({
  search: '',
  is_active: null,
})

const formOpen = ref(false)
const editingId = ref(null)
const statusLoading = ref(false)

const statusDialog = reactive({
  open: false,
  poli: null,
})

const statusFilterOptions = [
  { label: 'Semua Status', value: null },
  { label: 'Aktif', value: true },
  { label: 'Nonaktif', value: false },
]

const cleanFilters = computed(() => ({
  search: filters.search || undefined,
  ...(filters.is_active === null ? {} : { is_active: filters.is_active }),
}))

const hasActiveFilters = computed(() => Boolean(filters.search || filters.is_active !== null))

const summaryCards = computed(() => [
  {
    label: 'Total Poli',
    value: poliStore.summary?.total,
    icon: 'local_hospital',
    bg: '#eaf3fc',
    color: '#195eaa',
  },
  {
    label: 'Poli Aktif',
    value: poliStore.summary?.aktif,
    icon: 'check_circle',
    bg: '#e7f8f0',
    color: '#0f766e',
  },
  {
    label: 'Poli Nonaktif',
    value: poliStore.summary?.nonaktif,
    icon: 'block',
    bg: '#f1f5f9',
    color: '#64748b',
  },
])

function reloadList() {
  poliStore.fetchItems(cleanFilters.value, true)
}

async function loadMore(done) {
  await poliStore.fetchItems(cleanFilters.value, false)
  if (typeof done === 'function') {
    done(!poliStore.hasMore)
  }
}

function resetFilters() {
  filters.search = ''
  filters.is_active = null
  reloadList()
}

function openCreate() {
  editingId.value = null
  formOpen.value = true
}

function openEdit(poli) {
  editingId.value = poli.id
  formOpen.value = true
}

function askToggleStatus(poli) {
  statusDialog.poli = poli
  statusDialog.open = true
}

async function confirmToggleStatus() {
  if (!statusDialog.poli) return
  statusLoading.value = true
  try {
    const wasActive = statusDialog.poli.is_active
    await poliStore.toggleStatus(statusDialog.poli, cleanFilters.value)
    statusDialog.open = false
    $q.notify({
      type: 'positive',
      message: `Poli berhasil ${wasActive ? 'dinonaktifkan' : 'diaktifkan'}.`,
      position: 'top',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.message ?? 'Status poli gagal diperbarui.',
      position: 'top',
    })
  } finally {
    statusLoading.value = false
  }
}

function onFormSaved() {
  poliStore.fetchSummary()
}

onMounted(() => {
  reloadList()
  poliStore.fetchSummary()
})
</script>

<style scoped lang="scss">
.poli-page {
  background: #f5f7fa;
}

.poli-container {
  padding: 24px 28px 48px;
}

.poli-breadcrumbs {
  margin-bottom: 14px;
  color: #64748b;
  font-size: 0.86rem;
  font-weight: 600;
}

.poli-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.poli-header h1 {
  margin: 0;
  color: #102a43;
  font-size: 1.55rem;
  font-weight: 800;
  line-height: 1.2;
}

.poli-header p {
  margin: 4px 0 0;
  color: #64748b;
  font-size: 0.9rem;
}

.summary-card,
.filter-card {
  border-color: #dce6f0;
  border-radius: 14px;
  background: #fff;
}

.summary-label {
  color: #64748b;
  font-size: 0.8rem;
  font-weight: 600;
}

.summary-value {
  margin-top: 4px;
  color: #102a43;
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.15;
}

.summary-icon {
  display: grid;
  width: 46px;
  height: 46px;
  place-items: center;
  border-radius: 12px;
}

@media (max-width: 700px) {
  .poli-container {
    padding: 16px 14px 36px;
  }
}
</style>
