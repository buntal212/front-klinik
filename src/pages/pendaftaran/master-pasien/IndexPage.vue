<template>
  <q-page class="unik-page">
    <div class="unik-page-container">
      <q-breadcrumbs class="unik-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Pendaftaran" to="/menu/pendaftaran" />
        <q-breadcrumbs-el label="Master Pasien" />
      </q-breadcrumbs>

      <div class="page-header">
        <div>
          <h1 class="unik-page-title">Master Pasien</h1>
          <p class="unik-page-subtitle">
            Daftar data induk pasien terdaftar, nomor rekam medis, dan ringkasan identitas.
          </p>
        </div>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="how_to_reg"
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
          <div class="col-12 col-md-6">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              label="Cari No. RM, nama pasien, atau NIK 16 digit"
              @update:model-value="loadPage(1)"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="filters.gender"
              outlined
              dense
              emit-value
              map-options
              :options="genderOptions"
              label="Jenis Kelamin"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="filters.active"
              outlined
              dense
              emit-value
              map-options
              :options="statusOptions"
              label="Status"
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
          <template #body-cell-medical_record_number="props">
            <q-td :props="props">
              <span class="text-weight-bold text-primary">{{
                props.row.medical_record_number
              }}</span>
            </q-td>
          </template>

          <template #body-cell-name="props">
            <q-td :props="props">
              <div class="text-weight-bold text-unik-text">{{ props.row.name }}</div>
              <div class="text-caption text-unik-text-muted">
                NIK: {{ props.row.nik_masked || '—' }}
              </div>
            </q-td>
          </template>

          <template #body-cell-gender="props">
            <q-td :props="props">{{ genderLabel(props.row.gender) }}</q-td>
          </template>

          <template #body-cell-birth_date="props">
            <q-td :props="props">
              <div>{{ formatDate(props.row.birth_date) }}</div>
              <div class="text-caption text-unik-text-muted">
                {{ props.row.current_age || '—' }}
              </div>
            </q-td>
          </template>

          <template #body-cell-visits_count="props">
            <q-td :props="props">
              <q-badge
                :color="props.row.visits_count > 0 ? 'unik-action-soft' : 'unik-neutral-soft'"
                :text-color="props.row.visits_count > 0 ? 'primary' : 'unik-text-muted'"
                class="q-px-sm q-py-xs"
              >
                {{ props.row.visits_count ?? 0 }} kunjungan
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-active="props">
            <q-td :props="props">
              <q-badge
                :color="props.row.active ? 'positive' : 'unik-text-muted'"
                class="q-px-sm q-py-xs"
              >
                {{ props.row.active ? 'Aktif' : 'Nonaktif' }}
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
                aria-label="Detail pasien"
                @click="openDetail(props.row)"
              >
                <q-tooltip>Lihat Detail</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #no-data>
            <div class="full-width column flex-center q-pa-xl text-unik-text-muted">
              <q-icon name="groups" size="42px" color="unik-text-faint" class="q-mb-sm" />
              <div class="text-subtitle2">Belum ada data pasien ditemukan.</div>
              <div class="text-caption q-mt-xs">
                Ubah kata kunci pencarian atau daftarkan pasien baru melalui Registrasi Kunjungan.
              </div>
            </div>
          </template>
        </q-table>

        <q-separator v-if="store.pagination.lastPage > 1" />
        <div
          v-if="store.pagination.lastPage > 1"
          class="row items-center justify-between q-pa-md text-caption text-unik-text-muted"
        >
          <span>Total {{ store.pagination.total }} pasien</span>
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
            <div class="text-h6 text-weight-bold text-unik-text">Detail Pasien</div>
            <div v-if="detailData" class="text-caption text-unik-text-muted">
              No. RM: {{ detailData.medical_record_number }}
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
                  <div class="detail-title">Identitas</div>
                  <dl class="detail-grid">
                    <dt>Nama Lengkap</dt>
                    <dd>{{ detailData.name }}</dd>
                    <dt>NIK</dt>
                    <dd>{{ detailData.nik_masked || '—' }}</dd>
                    <dt>Jenis Kelamin</dt>
                    <dd>{{ genderLabel(detailData.gender) }}</dd>
                    <dt>Tempat, Tgl Lahir</dt>
                    <dd>
                      {{ detailData.birth_place || '—' }}, {{ formatDate(detailData.birth_date) }}
                    </dd>
                    <dt>Umur Saat Ini</dt>
                    <dd>{{ detailData.current_age || '—' }}</dd>
                  </dl>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-12 col-md-6">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Demografi & Kontak</div>
                  <dl class="detail-grid">
                    <dt>No. HP</dt>
                    <dd>{{ detailData.patient?.phone || '—' }}</dd>
                    <dt>Email</dt>
                    <dd>{{ detailData.patient?.email || '—' }}</dd>
                    <dt>Agama</dt>
                    <dd>{{ detailData.patient?.religion || '—' }}</dd>
                    <dt>Pekerjaan</dt>
                    <dd>{{ detailData.patient?.occupation || '—' }}</dd>
                    <dt>Pendidikan</dt>
                    <dd>{{ detailData.patient?.education || '—' }}</dd>
                  </dl>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-12">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Alamat & Penanggung Jawab</div>
                  <dl class="detail-grid">
                    <dt>Alamat</dt>
                    <dd>{{ detailData.patient?.address || '—' }}</dd>
                    <dt>RT / RW</dt>
                    <dd>
                      {{
                        [detailData.patient?.rt, detailData.patient?.rw]
                          .filter(Boolean)
                          .join(' / ') || '—'
                      }}
                    </dd>
                    <dt>Penanggung Jawab</dt>
                    <dd>
                      {{ detailData.patient?.responsible_person || '—' }}
                      <span
                        v-if="detailData.patient?.responsible_person_relation"
                        class="text-unik-text-muted"
                      >
                        ({{ detailData.patient.responsible_person_relation }})
                      </span>
                    </dd>
                    <dt>Telepon PJ</dt>
                    <dd>{{ detailData.patient?.responsible_person_phone || '—' }}</dd>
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
import { computed, onMounted, reactive, ref } from 'vue'
import { useMasterPasienStore } from '@/stores/pendaftaran/masterPasien'
import { errorMessage } from '@/utils/notify'

const store = useMasterPasienStore()

const filters = reactive({
  search: '',
  gender: null,
  active: null,
})

const detailOpen = ref(false)
const detailLoading = ref(false)
const detailError = ref('')
const detailData = ref(null)

const genderOptions = [
  { label: 'Semua Gender', value: null },
  { label: 'Laki-laki', value: 'male' },
  { label: 'Perempuan', value: 'female' },
  { label: 'Lainnya', value: 'other' },
  { label: 'Tidak diketahui', value: 'unknown' },
]

const statusOptions = [
  { label: 'Semua Status', value: null },
  { label: 'Aktif', value: true },
  { label: 'Nonaktif', value: false },
]

const columns = [
  {
    name: 'medical_record_number',
    label: 'No. RM',
    field: 'medical_record_number',
    align: 'left',
  },
  { name: 'name', label: 'Nama & NIK', field: 'name', align: 'left' },
  { name: 'gender', label: 'Gender', field: 'gender', align: 'left' },
  { name: 'birth_date', label: 'Tgl Lahir & Umur', field: 'birth_date', align: 'left' },
  { name: 'phone', label: 'Telepon', field: (row) => row.phone || '—', align: 'left' },
  { name: 'visits_count', label: 'Kunjungan', field: 'visits_count', align: 'center' },
  { name: 'active', label: 'Status', field: 'active', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'actions', align: 'right' },
]

const summaryCards = computed(() => [
  {
    label: 'Total Pasien',
    value: store.summary.total,
    icon: 'groups',
    toneClass: 'bg-unik-action-soft text-primary',
  },
  {
    label: 'Pasien Aktif',
    value: store.summary.aktif,
    icon: 'verified_user',
    toneClass: 'bg-unik-positive-soft text-positive',
  },
  {
    label: 'Nonaktif',
    value: store.summary.nonaktif,
    icon: 'person_off',
    toneClass: 'bg-unik-neutral-soft text-unik-text-muted',
  },
])

function genderLabel(value) {
  return genderOptions.find((item) => item.value === value)?.label ?? '—'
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
  store.fetchPatients({
    page,
    search: filters.search,
    gender: filters.gender,
    active: filters.active,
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
    detailError.value = errorMessage(error, 'Detail pasien gagal dimuat.')
  } finally {
    detailLoading.value = false
  }
}

onMounted(() => loadPage(1))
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
