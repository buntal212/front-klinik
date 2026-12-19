<template>
  <q-page class="pegawai-page">
    <div class="pegawai-container unik-page-container">
      <q-breadcrumbs class="pegawai-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Master" to="/menu/master" />
        <q-breadcrumbs-el label="Pegawai" />
      </q-breadcrumbs>

      <div class="pegawai-header">
        <div>
          <h1>Master Pegawai</h1>
          <p>Kelola data identitas, penempatan unit kerja, profesi, dan dokumen kepegawaian.</p>
        </div>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="person_add"
          label="Tambah Pegawai"
          @click="openCreate"
        />
      </div>

      <div class="row q-col-gutter-md q-mb-lg">
        <div v-for="card in summaryCards" :key="card.label" class="col-12 col-sm-6 col-lg-3">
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
          <div class="col-12 col-md-4">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              label="Cari nama, kode pegawai, atau NIP"
              @update:model-value="reloadList"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <q-select
              v-model="filters.profesi_id"
              outlined
              dense
              clearable
              emit-value
              map-options
              option-value="id"
              option-label="nama"
              :options="profesiStore.options"
              label="Profesi"
              @update:model-value="reloadList"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <q-select
              v-model="filters.jabatan_id"
              outlined
              dense
              clearable
              emit-value
              map-options
              option-value="id"
              option-label="nama"
              :options="jabatanStore.options"
              label="Jabatan"
              @update:model-value="reloadList"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <q-select
              v-model="filters.unit_kerja_id"
              outlined
              dense
              clearable
              emit-value
              map-options
              option-value="id"
              option-label="nama"
              :options="unitKerjaStore.options"
              label="Unit Kerja"
              @update:model-value="reloadList"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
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

      <ListPegawai
        :items="pegawaiStore.items"
        :is-loading="pegawaiStore.isLoading"
        :is-loading-more="pegawaiStore.isLoadingMore"
        :has-more="pegawaiStore.hasMore"
        :error="pegawaiStore.error"
        :has-active-filters="hasActiveFilters"
        :photo-urls="pegawaiStore.photoUrls"
        @load-more="loadMore"
        @retry="reloadList"
        @reset-filters="resetFilters"
        @create="openCreate"
        @detail="openDetail"
        @edit="openEdit"
        @toggle-status="askToggleStatus"
        @ensure-photo="ensurePhoto"
      />
    </div>

    <FormPegawai
      v-model="formOpen"
      :pegawai-id="editingId"
      :filters="cleanFilters"
      :profesi-options="profesiStore.options"
      :jabatan-options="jabatanStore.options"
      :unit-kerja-options="unitKerjaStore.options"
      :status-options="statusKepegawaianStore.options"
      :pendidikan-options="pendidikanStore.options"
      @saved="onFormSaved"
      @dokumen-changed="reloadList"
    />

    <DetailPegawai
      v-model="detailOpen"
      :pegawai-id="detailId"
      @edit="openEditFromDetail"
      @toggle-status="askToggleStatus"
      @dokumen-changed="reloadList"
    />

    <q-dialog v-model="statusDialog.open">
      <q-card class="unik-confirm-dialog">
        <q-card-section class="text-h6 text-weight-bold">
          {{ statusDialog.pegawai?.is_active ? 'Nonaktifkan Pegawai' : 'Aktifkan Pegawai' }}
        </q-card-section>
        <q-card-section class="text-body2 text-unik-text-soft">
          {{
            statusDialog.pegawai?.is_active
              ? `Yakin ingin menonaktifkan "${statusDialog.pegawai?.nama}"? Riwayat data dan dokumen tetap tersimpan.`
              : `Aktifkan kembali pegawai "${statusDialog.pegawai?.nama}"?`
          }}
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            :color="statusDialog.pegawai?.is_active ? 'negative' : 'positive'"
            unelevated
            no-caps
            :label="statusDialog.pegawai?.is_active ? 'Nonaktifkan' : 'Aktifkan'"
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
import { usePegawaiStore } from '@/stores/master/pegawai'
import { useProfesiStore } from '@/stores/master/profesi'
import { useJabatanStore } from '@/stores/master/jabatan'
import { useUnitKerjaStore } from '@/stores/master/unitkerja'
import { useStatusKepegawaianStore } from '@/stores/master/statuskepegawaian'
import { usePendidikanStore } from '@/stores/master/pendidikan'

const ListPegawai = defineAsyncComponent(() => import('./comp/ListPegawai.vue'))
const FormPegawai = defineAsyncComponent(() => import('./comp/FormPegawai.vue'))
const DetailPegawai = defineAsyncComponent(() => import('./comp/DetailPegawai.vue'))

const pegawaiStore = usePegawaiStore()
const profesiStore = useProfesiStore()
const jabatanStore = useJabatanStore()
const unitKerjaStore = useUnitKerjaStore()
const statusKepegawaianStore = useStatusKepegawaianStore()
const pendidikanStore = usePendidikanStore()

const filters = reactive({
  search: '',
  profesi_id: null,
  jabatan_id: null,
  unit_kerja_id: null,
  is_active: null,
})

const formOpen = ref(false)
const editingId = ref(null)
const detailOpen = ref(false)
const detailId = ref(null)
const statusLoading = ref(false)

const statusDialog = reactive({
  open: false,
  pegawai: null,
})

const statusFilterOptions = [
  { label: 'Semua Status', value: null },
  { label: 'Aktif', value: true },
  { label: 'Nonaktif', value: false },
]

const cleanFilters = computed(() => ({
  search: filters.search || undefined,
  profesi_id: filters.profesi_id || undefined,
  jabatan_id: filters.jabatan_id || undefined,
  unit_kerja_id: filters.unit_kerja_id || undefined,
  ...(filters.is_active === null ? {} : { is_active: filters.is_active }),
}))

const hasActiveFilters = computed(() =>
  Boolean(
    filters.search ||
    filters.profesi_id ||
    filters.jabatan_id ||
    filters.unit_kerja_id ||
    filters.is_active !== null,
  ),
)

const summaryCards = computed(() => [
  {
    label: 'Total Pegawai',
    value: pegawaiStore.summary?.total,
    icon: 'groups',
    bg: 'var(--unik-action-soft)',
    color: 'var(--unik-action)',
  },
  {
    label: 'Pegawai Aktif',
    value: pegawaiStore.summary?.aktif,
    icon: 'verified_user',
    bg: 'var(--unik-positive-soft)',
    color: 'var(--unik-positive-strong)',
  },
  {
    label: 'Pegawai Nonaktif',
    value: pegawaiStore.summary?.nonaktif,
    icon: 'person_off',
    bg: 'var(--unik-neutral-soft)',
    color: 'var(--unik-text-muted)',
  },
  {
    label: 'Tenaga Kesehatan',
    value: pegawaiStore.summary?.tenaga_kesehatan,
    icon: 'medical_services',
    bg: 'var(--unik-info-soft)',
    color: 'var(--unik-info-strong)',
  },
])

function reloadList() {
  pegawaiStore.fetchItems(cleanFilters.value, true)
}

async function loadMore(done) {
  await pegawaiStore.fetchItems(cleanFilters.value, false)
  if (typeof done === 'function') {
    done(!pegawaiStore.hasMore)
  }
}

function resetFilters() {
  filters.search = ''
  filters.profesi_id = null
  filters.jabatan_id = null
  filters.unit_kerja_id = null
  filters.is_active = null
  reloadList()
}

function openCreate() {
  editingId.value = null
  formOpen.value = true
}

function openEdit(pegawai) {
  editingId.value = pegawai.id
  formOpen.value = true
}

function openEditFromDetail(pegawai) {
  detailOpen.value = false
  openEdit(pegawai)
}

function openDetail(pegawai) {
  detailId.value = pegawai.id
  detailOpen.value = true
}

function askToggleStatus(pegawai) {
  statusDialog.pegawai = pegawai
  statusDialog.open = true
}

async function confirmToggleStatus() {
  if (!statusDialog.pegawai) return
  statusLoading.value = true
  try {
    const wasActive = statusDialog.pegawai.is_active
    await pegawaiStore.toggleStatus(statusDialog.pegawai, cleanFilters.value)
    statusDialog.open = false
    notifySuccess(`Pegawai berhasil ${wasActive ? 'dinonaktifkan' : 'diaktifkan'}.`)
  } catch (err) {
    notifyErrorFrom(err, 'Status pegawai gagal diperbarui.')
  } finally {
    statusLoading.value = false
  }
}

function ensurePhoto(pegawai) {
  if (pegawai?.has_foto) {
    pegawaiStore.fetchPhotoUrl(pegawai.id)
  }
}

function onFormSaved() {
  pegawaiStore.fetchSummary()
}

onMounted(() => {
  reloadList()
  pegawaiStore.fetchSummary()
  profesiStore.fetchOptions()
  jabatanStore.fetchOptions()
  unitKerjaStore.fetchOptions()
  statusKepegawaianStore.fetchOptions()
  pendidikanStore.fetchOptions()
})
</script>

<style scoped lang="scss">
.pegawai-page {
  background: var(--unik-bg);
}

.pegawai-container {
  // Jarak halaman diatur kelas global .unik-page-container.
}

.pegawai-breadcrumbs {
  margin-bottom: 14px;
  color: var(--unik-text-muted);
  font-size: 0.86rem;
  font-weight: 600;
}

.pegawai-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.pegawai-header h1 {
  margin: 0;
  color: var(--unik-text);
  font-size: 1.55rem;
  font-weight: 800;
  line-height: 1.2;
}

.pegawai-header p {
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
