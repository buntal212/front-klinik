<template>
  <q-page class="unik-page">
    <div class="unik-page-container">
      <q-breadcrumbs class="unik-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Pendaftaran" to="/menu/pendaftaran" />
        <q-breadcrumbs-el label="Riwayat Pendaftaran" />
      </q-breadcrumbs>

      <div class="page-header">
        <div>
          <h1 class="unik-page-title">Riwayat Pendaftaran</h1>
          <p class="unik-page-subtitle">
            Catatan transaksi pendaftaran kunjungan dan snapshot data pasien saat berobat.
          </p>
        </div>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          label="Registrasi Kunjungan"
          to="/pendaftaran/registrasi-kunjungan"
        />
      </div>

      <div class="row q-col-gutter-md q-mb-lg">
        <div v-for="card in summaryCards" :key="card.label" class="col-12 col-sm-4">
          <q-card flat bordered class="unik-card">
            <q-card-section class="row items-center justify-between no-wrap">
              <div>
                <div class="summary-label">{{ card.label }}</div>
                <div class="summary-value">{{ card.value ?? 0 }}</div>
              </div>
              <div class="summary-icon" :class="card.toneClass">
                <q-icon :name="card.icon" size="24px" />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-card flat bordered class="unik-card q-mb-md">
        <q-card-section class="row q-col-gutter-md items-center">
          <div class="col-12 col-md-4">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              label="Cari No. Kunjungan, No. RM, atau nama"
              @update:model-value="loadPage(1)"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <DateInput
              v-model="filters.visit_date_from"
              dense
              clearable
              label="Dari Tanggal"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <DateInput
              v-model="filters.visit_date_to"
              dense
              clearable
              label="Sampai Tanggal"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <q-select
              v-model="filters.poli_id"
              outlined
              dense
              clearable
              emit-value
              map-options
              option-value="id"
              option-label="nama_poli"
              :options="registrationStore.options.polis"
              label="Poli"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <q-select
              v-model="filters.visit_type"
              outlined
              dense
              emit-value
              map-options
              :options="visitTypeOptions"
              label="Jenis"
              @update:model-value="loadPage(1)"
            />
          </div>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="unik-card">
        <q-banner v-if="store.error" class="unik-alert-error q-ma-md" rounded>
          <template #avatar><q-icon name="error_outline" color="negative" /></template>
          {{ store.error }}
          <template #action>
            <q-btn flat no-caps color="negative" label="Coba Lagi" @click="loadPage()" />
          </template>
        </q-banner>

        <q-table
          flat
          row-key="id"
          :rows="store.items"
          :columns="columns"
          :loading="store.isLoading"
          hide-pagination
          :rows-per-page-options="[0]"
        >
          <template #body-cell-visit_number="props">
            <q-td :props="props">
              <div class="text-weight-bold text-primary">{{ props.row.visit_number }}</div>
              <div class="text-caption text-unik-text-muted">
                {{ formatDate(props.row.visit_date) }} · {{ props.row.registration_time }}
              </div>
            </q-td>
          </template>

          <template #body-cell-patient_name="props">
            <q-td :props="props">
              <div class="text-weight-bold text-unik-text">{{ props.row.patient_name }}</div>
              <div class="text-caption text-unik-text-muted">
                RM {{ props.row.medical_record_number || '—' }} · {{ props.row.age_label || '—' }}
              </div>
            </q-td>
          </template>

          <template #body-cell-poli="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ props.row.poli?.nama_poli || '—' }}</div>
              <div class="text-caption text-unik-text-muted">
                {{ props.row.practitioner?.name || '—' }}
              </div>
            </q-td>
          </template>

          <template #body-cell-payer="props">
            <q-td :props="props">
              <div>{{ props.row.payer?.nama_sistem_bayar || '—' }}</div>
              <div class="text-caption text-unik-text-muted">
                {{ props.row.payer?.jenis || '' }}
              </div>
            </q-td>
          </template>

          <template #body-cell-visit_type="props">
            <q-td :props="props">
              <q-badge
                :color="props.row.visit_type === 'new' ? 'unik-positive-soft' : 'unik-action-soft'"
                :text-color="props.row.visit_type === 'new' ? 'positive' : 'primary'"
                class="q-px-sm q-py-xs"
              >
                {{ visitTypeLabel(props.row.visit_type) }}
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="visibility"
                aria-label="Detail kunjungan"
                @click="openDetail(props.row)"
              >
                <q-tooltip>Lihat Detail</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #no-data>
            <div class="full-width column flex-center q-pa-xl text-unik-text-muted">
              <q-icon name="history" size="42px" color="unik-text-faint" class="q-mb-sm" />
              <div class="text-subtitle2">Belum ada riwayat pendaftaran ditemukan.</div>
              <div class="text-caption q-mt-xs">
                Sesuaikan filter pencarian atau buat pendaftaran baru di menu Registrasi Kunjungan.
              </div>
            </div>
          </template>
        </q-table>

        <q-separator v-if="store.pagination.lastPage > 1" />
        <div
          v-if="store.pagination.lastPage > 1"
          class="row items-center justify-between q-pa-md text-caption text-unik-text-muted"
        >
          <span>Total {{ store.pagination.total }} kunjungan</span>
          <q-pagination
            :model-value="store.pagination.page"
            :max="store.pagination.lastPage"
            :max-pages="6"
            boundary-numbers
            direction-links
            color="primary"
            @update:model-value="loadPage"
          />
        </div>
      </q-card>
    </div>

    <q-dialog v-model="detailOpen">
      <q-card class="unik-form-dialog unik-form-dialog--wide">
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-h6 text-weight-bold text-unik-text">Detail Kunjungan</div>
            <div v-if="detailData" class="text-caption text-unik-text-muted">
              {{ detailData.visit_number }} · {{ formatDate(detailData.visit_date) }}
              {{ detailData.registration_time }}
            </div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-separator />

        <div v-if="detailLoading" class="row justify-center q-pa-xl">
          <q-spinner color="primary" size="36px" />
        </div>

        <q-card-section v-else-if="detailError">
          <q-banner class="unik-alert-error" rounded>{{ detailError }}</q-banner>
        </q-card-section>

        <q-card-section v-else-if="detailData" class="detail-body unik-form-body">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Layanan & Penjamin</div>
                  <dl class="detail-grid">
                    <dt>Poli Tujuan</dt>
                    <dd>{{ detailData.poli?.nama_poli || '—' }}</dd>
                    <dt>Dokter</dt>
                    <dd>{{ detailData.practitioner?.name || '—' }}</dd>
                    <dt>Jenis Kunjungan</dt>
                    <dd>{{ visitTypeLabel(detailData.visit_type) }}</dd>
                    <dt>Cara Kunjungan</dt>
                    <dd>{{ visitMethodLabel(detailData.visit_method) }}</dd>
                    <dt>Penjamin</dt>
                    <dd>{{ detailData.payer?.nama_sistem_bayar || '—' }}</dd>
                    <dt>No. Kartu</dt>
                    <dd>{{ detailData.snapshot?.insurance_number || '—' }}</dd>
                    <dt>No. Rujukan</dt>
                    <dd>{{ detailData.snapshot?.referral_number || '—' }}</dd>
                  </dl>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-12 col-md-6">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Snapshot Pasien Saat Kunjungan</div>
                  <dl class="detail-grid">
                    <dt>No. RM</dt>
                    <dd>{{ detailData.medical_record_number || '—' }}</dd>
                    <dt>Nama</dt>
                    <dd>{{ detailData.patient_name }}</dd>
                    <dt>NIK</dt>
                    <dd>{{ detailData.snapshot?.patient_nik_masked || '—' }}</dd>
                    <dt>Umur Kunjungan</dt>
                    <dd>{{ detailData.age_label || '—' }}</dd>
                    <dt>Telepon</dt>
                    <dd>{{ detailData.snapshot?.patient_phone || '—' }}</dd>
                    <dt>Alamat</dt>
                    <dd>{{ detailData.snapshot?.patient_address || '—' }}</dd>
                    <dt>Keluhan Awal</dt>
                    <dd>{{ detailData.snapshot?.chief_complaint || '—' }}</dd>
                  </dl>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Tutup" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, reactive, ref } from 'vue'
import { useRegistrasiKunjunganStore } from '@/stores/pendaftaran/registrasiKunjungan'
import { useRiwayatPendaftaranStore } from '@/stores/pendaftaran/riwayatPendaftaran'
import { errorMessage } from '@/utils/notify'

const DateInput = defineAsyncComponent(() => import('@/components/DateInput.vue'))

const store = useRiwayatPendaftaranStore()
const registrationStore = useRegistrasiKunjunganStore()

const filters = reactive({
  search: '',
  visit_date_from: '',
  visit_date_to: '',
  poli_id: null,
  visit_type: null,
})

const detailOpen = ref(false)
const detailLoading = ref(false)
const detailError = ref('')
const detailData = ref(null)

const visitTypeOptions = [
  { label: 'Semua Jenis', value: null },
  { label: 'Kunjungan baru', value: 'new' },
  { label: 'Kunjungan ulang', value: 'follow_up' },
  { label: 'Lainnya', value: 'other' },
]

const visitMethodMap = {
  walk_in: 'Datang langsung',
  referral: 'Rujukan',
  emergency: 'Gawat darurat',
  other: 'Lainnya',
}

const columns = [
  { name: 'visit_number', label: 'No. Kunjungan & Waktu', field: 'visit_number', align: 'left' },
  { name: 'patient_name', label: 'Pasien', field: 'patient_name', align: 'left' },
  { name: 'poli', label: 'Poli & Dokter', field: 'poli', align: 'left' },
  { name: 'payer', label: 'Penjamin', field: 'payer', align: 'left' },
  { name: 'visit_type', label: 'Jenis', field: 'visit_type', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'actions', align: 'right' },
]

const summaryCards = computed(() => [
  {
    label: 'Total Kunjungan',
    value: store.summary.total,
    icon: 'history',
    toneClass: 'bg-unik-action-soft text-primary',
  },
  {
    label: 'Kunjungan Hari Ini',
    value: store.summary.hari_ini,
    icon: 'today',
    toneClass: 'bg-unik-positive-soft text-positive',
  },
  {
    label: 'Kunjungan Baru',
    value: store.summary.kunjungan_baru,
    icon: 'person_add',
    toneClass: 'bg-unik-info-soft text-unik-info-strong',
  },
])

function visitTypeLabel(value) {
  return visitTypeOptions.find((item) => item.value === value)?.label ?? value ?? '—'
}

function visitMethodLabel(value) {
  return visitMethodMap[value] ?? value ?? '—'
}

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function loadPage(page = store.pagination.page) {
  store.fetchVisits({
    page,
    search: filters.search,
    visit_date_from: filters.visit_date_from,
    visit_date_to: filters.visit_date_to,
    poli_id: filters.poli_id,
    visit_type: filters.visit_type,
  })
}

async function openDetail(row) {
  detailOpen.value = true
  detailLoading.value = true
  detailError.value = ''
  detailData.value = null
  try {
    detailData.value = await store.fetchDetail(row.id)
  } catch (error) {
    detailError.value = errorMessage(error, 'Detail kunjungan gagal dimuat.')
  } finally {
    detailLoading.value = false
  }
}

onMounted(() => {
  loadPage(1)
  if (!registrationStore.options.polis.length) {
    registrationStore.fetchOptions().catch(() => {})
  }
})
</script>

<style scoped lang="scss">
.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.summary-label {
  color: var(--unik-text-muted);
  font-size: 0.82rem;
  font-weight: 600;
}

.summary-value {
  margin-top: 4px;
  color: var(--unik-text);
  font-size: 1.55rem;
  font-weight: 800;
  line-height: 1.15;
}

.summary-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
}

.detail-body {
  max-height: 70vh;
  overflow-y: auto;
}

.detail-section {
  height: 100%;
}

.detail-title {
  margin-bottom: 12px;
  color: var(--unik-text);
  font-size: 0.92rem;
  font-weight: 800;
}

.detail-grid {
  display: grid;
  grid-template-columns: 132px 1fr;
  gap: 8px 12px;
  margin: 0;
  font-size: 0.85rem;
}

.detail-grid dt {
  color: var(--unik-text-muted);
}

.detail-grid dd {
  margin: 0;
  color: var(--unik-text);
  font-weight: 600;
  word-break: break-word;
}
</style>
