<template>
  <q-page class="master-medis-page">
    <div class="master-medis-container unik-page-container">
      <q-breadcrumbs class="master-medis-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Master" to="/menu/master" />
        <q-breadcrumbs-el label="Tarif" />
      </q-breadcrumbs>

      <div class="master-medis-header">
        <div>
          <h1>Master Tarif Layanan</h1>
          <p>
            Kelola daftar tarif layanan klinik (tindakan, obat, kamar, administrasi, laboratorium,
            radiologi, dll).
          </p>
        </div>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          label="Tambah Tarif"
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
          <div class="col-12 col-md-5">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              label="Cari kode tarif atau nama tarif"
              @update:model-value="reloadList"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="filters.jenis"
              outlined
              dense
              emit-value
              map-options
              :options="jenisFilterOptions"
              label="Jenis Tarif"
              @update:model-value="reloadList"
            />
          </div>
          <div class="col-12 col-md-3">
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

      <ListTarif
        :items="store.items"
        :is-loading="store.isLoading"
        :is-loading-more="store.isLoadingMore"
        :has-more="store.hasMore"
        :error="store.error"
        :has-active-filters="hasActiveFilters"
        @load-more="loadMore"
        @retry="reloadList"
        @reset-filters="resetFilters"
        @create="openCreate"
        @edit="openEdit"
        @toggle-status="askToggleStatus"
      />
    </div>

    <FormTarif
      v-model="formOpen"
      :item-id="editingId"
      :filters="cleanFilters"
      @saved="onFormSaved"
    />

    <q-dialog v-model="statusDialog.open">
      <q-card class="unik-confirm-dialog">
        <q-card-section class="text-h6 text-weight-bold">
          {{ statusDialog.item?.is_active ? 'Nonaktifkan Tarif' : 'Aktifkan Tarif' }}
        </q-card-section>
        <q-card-section class="text-body2 text-unik-text-soft">
          {{
            statusDialog.item?.is_active
              ? `Yakin ingin menonaktifkan "${statusDialog.item?.nama_tarif}" (${statusDialog.item?.kode_tarif})?`
              : `Aktifkan kembali "${statusDialog.item?.nama_tarif}" (${statusDialog.item?.kode_tarif})?`
          }}
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            :color="statusDialog.item?.is_active ? 'warning' : 'positive'"
            unelevated
            no-caps
            :label="statusDialog.item?.is_active ? 'Nonaktifkan' : 'Aktifkan'"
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
import { useTarifStore } from '@/stores/master/tarif'

const ListTarif = defineAsyncComponent(() => import('./comp/ListTarif.vue'))
const FormTarif = defineAsyncComponent(() => import('./comp/FormTarif.vue'))

const store = useTarifStore()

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
  item: null,
})

const jenisFilterOptions = [
  { label: 'Semua Jenis', value: null },
  { label: 'Tindakan', value: 'Tindakan' },
  { label: 'Obat', value: 'Obat' },
  { label: 'Kamar', value: 'Kamar' },
  { label: 'Administrasi', value: 'Administrasi' },
  { label: 'Laboratorium', value: 'Laboratorium' },
  { label: 'Radiologi', value: 'Radiologi' },
  { label: 'Lainnya', value: 'Lainnya' },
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
    label: 'Total Tarif',
    value: store.summary?.total,
    icon: 'attach_money',
    bg: 'var(--unik-action-soft)',
    color: 'var(--unik-action)',
  },
  {
    label: 'Tarif Aktif',
    value: store.summary?.aktif,
    icon: 'check_circle',
    bg: 'var(--unik-positive-soft)',
    color: 'var(--unik-positive-strong)',
  },
  {
    label: 'Tarif Nonaktif',
    value: store.summary?.nonaktif,
    icon: 'block',
    bg: 'var(--unik-neutral-soft)',
    color: 'var(--unik-text-muted)',
  },
])

function reloadList() {
  store.fetchItems(cleanFilters.value, true)
}

function loadMore(done) {
  store.fetchItems(cleanFilters.value, false).finally(() => done())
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
  statusDialog.item = item
  statusDialog.open = true
}

async function confirmToggleStatus() {
  if (!statusDialog.item) return
  statusLoading.value = true
  try {
    const updated = await store.toggleStatus(statusDialog.item, cleanFilters.value)
    notifySuccess(
      updated.is_active
        ? `Tarif "${updated.nama_tarif}" berhasil diaktifkan.`
        : `Tarif "${updated.nama_tarif}" berhasil dinonaktifkan.`,
    )
    statusDialog.open = false
  } catch (error) {
    notifyErrorFrom(error, 'Status tarif gagal diperbarui.')
  } finally {
    statusLoading.value = false
  }
}

function onFormSaved(message) {
  notifySuccess(message)
}

onMounted(() => {
  reloadList()
})
</script>

<style scoped lang="scss">
.master-medis-page {
  background: var(--unik-bg);
}

.master-medis-breadcrumbs {
  font-size: 0.84rem;
  margin-bottom: 12px;
}

.master-medis-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;

  h1 {
    margin: 0;
    font-size: 1.55rem;
    font-weight: 800;
    color: var(--unik-navy);
  }

  p {
    margin: 4px 0 0;
    color: var(--unik-text-muted);
    font-size: 0.92rem;
  }
}

.summary-card,
.filter-card {
  border-radius: 14px;
  border-color: var(--unik-border);
  background: var(--unik-surface);
}

.summary-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--unik-text-muted);
}

.summary-value {
  margin-top: 4px;
  font-size: 1.55rem;
  font-weight: 800;
  color: var(--unik-navy);
}

.summary-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: grid;
  place-items: center;
}

@media (max-width: 767px) {
  .master-medis-header {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
