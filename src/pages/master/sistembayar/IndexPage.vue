<template>
  <q-page class="sb-page">
    <div class="sb-container unik-page-container">
      <q-breadcrumbs class="sb-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Master" to="/menu/master" />
        <q-breadcrumbs-el label="Sistem Bayar" />
      </q-breadcrumbs>

      <div class="sb-header">
        <div>
          <h1>Master Sistem Bayar</h1>
          <p>Kelola daftar sistem bayar, jenis penjaminan, kode BPJS, dan status layanan.</p>
        </div>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          label="Tambah Sistem Bayar"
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
          <div class="col-12 col-md-6">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              label="Cari kode atau nama sistem bayar"
              @update:model-value="reloadList"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="filters.jenis"
              outlined
              dense
              emit-value
              map-options
              :options="jenisFilterOptions"
              label="Jenis"
              @update:model-value="reloadList"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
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

      <ListSistemBayar
        :items="sistemBayarStore.items"
        :is-loading="sistemBayarStore.isLoading"
        :is-loading-more="sistemBayarStore.isLoadingMore"
        :has-more="sistemBayarStore.hasMore"
        :error="sistemBayarStore.error"
        :has-active-filters="hasActiveFilters"
        @load-more="loadMore"
        @retry="reloadList"
        @reset-filters="resetFilters"
        @create="openCreate"
        @edit="openEdit"
        @toggle-status="askToggleStatus"
      />
    </div>

    <FormSistemBayar
      v-model="formOpen"
      :sistem-bayar-id="editingId"
      :filters="cleanFilters"
      @saved="onFormSaved"
    />

    <q-dialog v-model="statusDialog.open">
      <q-card class="unik-confirm-dialog">
        <q-card-section class="text-h6 text-weight-bold">
          {{
            statusDialog.sistemBayar?.is_active
              ? 'Nonaktifkan Sistem Bayar'
              : 'Aktifkan Sistem Bayar'
          }}
        </q-card-section>
        <q-card-section class="text-body2 text-unik-text-soft">
          {{
            statusDialog.sistemBayar?.is_active
              ? `Yakin ingin menonaktifkan "${statusDialog.sistemBayar?.nama_sistem_bayar}" (${statusDialog.sistemBayar?.kode_sistem_bayar})?`
              : `Aktifkan kembali "${statusDialog.sistemBayar?.nama_sistem_bayar}" (${statusDialog.sistemBayar?.kode_sistem_bayar})?`
          }}
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            :color="statusDialog.sistemBayar?.is_active ? 'warning' : 'positive'"
            unelevated
            no-caps
            :label="statusDialog.sistemBayar?.is_active ? 'Nonaktifkan' : 'Aktifkan'"
            :loading="statusLoading"
            @click="confirmToggleStatus"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, reactive, ref } from 'vue'
import { notifyErrorFrom, notifySuccess } from '@/utils/notify'
import { SISTEM_BAYAR_JENIS_OPTIONS, useSistemBayarStore } from '@/stores/master/sistembayar'

const ListSistemBayar = defineAsyncComponent(() => import('./comp/ListSistemBayar.vue'))
const FormSistemBayar = defineAsyncComponent(() => import('./comp/FormSistemBayar.vue'))

const sistemBayarStore = useSistemBayarStore()

const filters = reactive({
  search: '',
  jenis: null,
  is_active: null,
})

const formOpen = ref(false)
const editingId = ref(null)
const statusLoading = ref(false)

const statusDialog = reactive({
  open: false,
  sistemBayar: null,
})

const jenisFilterOptions = [
  { label: 'Semua Jenis', value: null },
  ...SISTEM_BAYAR_JENIS_OPTIONS.map((jenis) => ({ label: jenis, value: jenis })),
]

const statusFilterOptions = [
  { label: 'Semua Status', value: null },
  { label: 'Aktif', value: true },
  { label: 'Nonaktif', value: false },
]

const cleanFilters = computed(() => ({
  search: filters.search || undefined,
  jenis: filters.jenis || undefined,
  ...(filters.is_active === null ? {} : { is_active: filters.is_active }),
}))

const hasActiveFilters = computed(() =>
  Boolean(filters.search || filters.jenis || filters.is_active !== null),
)

const summaryCards = computed(() => [
  {
    label: 'Total Sistem Bayar',
    value: sistemBayarStore.summary?.total,
    icon: 'payments',
    bg: 'var(--unik-action-soft)',
    color: 'var(--unik-action)',
  },
  {
    label: 'Sistem Bayar Aktif',
    value: sistemBayarStore.summary?.aktif,
    icon: 'check_circle',
    bg: 'var(--unik-positive-soft)',
    color: 'var(--unik-positive-strong)',
  },
  {
    label: 'Sistem Bayar Nonaktif',
    value: sistemBayarStore.summary?.nonaktif,
    icon: 'block',
    bg: 'var(--unik-neutral-soft)',
    color: 'var(--unik-text-muted)',
  },
])

function reloadList() {
  sistemBayarStore.fetchItems(cleanFilters.value, true)
}

async function loadMore(done) {
  await sistemBayarStore.fetchItems(cleanFilters.value, false)
  if (typeof done === 'function') {
    done(!sistemBayarStore.hasMore)
  }
}

function resetFilters() {
  filters.search = ''
  filters.jenis = null
  filters.is_active = null
  reloadList()
}

function openCreate() {
  editingId.value = null
  formOpen.value = true
}

function openEdit(item) {
  editingId.value = item.id
  formOpen.value = true
}

function askToggleStatus(item) {
  statusDialog.sistemBayar = item
  statusDialog.open = true
}

async function confirmToggleStatus() {
  if (!statusDialog.sistemBayar) return
  statusLoading.value = true
  try {
    const wasActive = statusDialog.sistemBayar.is_active
    await sistemBayarStore.toggleStatus(statusDialog.sistemBayar, cleanFilters.value)
    statusDialog.open = false
    notifySuccess(`Sistem bayar berhasil ${wasActive ? 'dinonaktifkan' : 'diaktifkan'}.`)
  } catch (error) {
    notifyErrorFrom(error, 'Status sistem bayar gagal diperbarui.')
  } finally {
    statusLoading.value = false
  }
}

function onFormSaved() {
  sistemBayarStore.fetchSummary()
}

onMounted(() => {
  reloadList()
  sistemBayarStore.fetchSummary()
})
</script>

<style scoped lang="scss">
.sb-page {
  background: var(--unik-bg);
}

.sb-container {
  // Jarak halaman diatur kelas global .unik-page-container.
}

.sb-breadcrumbs {
  margin-bottom: 14px;
  color: var(--unik-text-muted);
  font-size: 0.86rem;
  font-weight: 600;
}

.sb-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.sb-header h1 {
  margin: 0;
  color: var(--unik-text);
  font-size: 1.55rem;
  font-weight: 800;
  line-height: 1.2;
}

.sb-header p {
  margin: 4px 0 0;
  color: var(--unik-text-muted);
  font-size: 0.9rem;
}

.summary-card,
.filter-card {
  border-color: var(--unik-border);
  border-radius: 14px;
  background: var(--unik-surface);
}

.summary-label {
  color: var(--unik-text-muted);
  font-size: 0.8rem;
  font-weight: 600;
}

.summary-value {
  margin-top: 4px;
  color: var(--unik-text);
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
</style>
