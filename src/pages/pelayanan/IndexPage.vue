<template>
  <q-page class="pelayanan-page">
    <div class="unik-page-container">
      <q-breadcrumbs class="pelayanan-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Pelayanan" />
        <q-breadcrumbs-el label="Daftar Kunjungan" />
      </q-breadcrumbs>

      <div class="page-header">
        <div>
          <h1 class="unik-page-title">Daftar Kunjungan Pelayanan</h1>
          <p class="unik-page-subtitle">
            Kelola pemeriksaan, diagnosis, prosedur, dan resep untuk setiap kunjungan pasien.
          </p>
        </div>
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
        <q-card-section class="row q-col-gutter-md items-center filter-row">
          <div class="col-12 col-md-6">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              label="Cari No. Kunjungan, No. RM, atau nama"
              @update:model-value="loadPage"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-sm-6 col-xl-2">
            <DateInput
              v-model="filters.visit_date_from"
              dense
              clearable
              label="Dari Tanggal"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-xl-2">
            <DateInput
              v-model="filters.visit_date_to"
              dense
              clearable
              label="Sampai Tanggal"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-xl-2">
            <q-select
              v-model="filters.poli_id"
              outlined
              dense
              clearable
              emit-value
              map-options
              option-value="id"
              option-label="nama_poli"
              :options="poliOptions"
              label="Poli"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-xl-2">
            <q-select
              v-model="filters.encounter_status"
              outlined
              dense
              clearable
              emit-value
              map-options
              :options="statusFilterOptions"
              label="Status Pelayanan"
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
            <q-btn flat no-caps color="negative" label="Coba Lagi" @click="loadPage(1)" />
          </template>
        </q-banner>

        <q-infinite-scroll
          :offset="140"
          :disable="!store.hasMore || store.isLoading || store.isLoadingMore"
          @load="onInfiniteLoad"
        >
          <template #loading>
            <div class="row justify-center q-pa-md">
              <q-spinner-dots color="primary" size="32px" />
            </div>
          </template>

          <div v-if="store.isInitialLoad" class="q-pa-xl text-center">
            <q-spinner color="primary" size="38px" />
            <p>Memuat daftar kunjungan...</p>
          </div>

          <div v-else-if="store.items.length === 0 && !store.error" class="q-pa-xl text-center">
            <q-icon name="search_off" size="42px" color="unik-text-faint" class="q-mb-sm" />
            <div class="text-subtitle2">Belum ada kunjungan pelayanan ditemukan.</div>
            <div class="text-caption q-mt-xs">Coba hapus filter atau kata kunci pencarian.</div>
          </div>

          <div v-else-if="store.items.length > 0" class="visit-grid q-pa-md">
            <div
              v-for="visit in store.items"
              :key="visit.id"
              class="visit-card q-card q-shadow-small unik-card"
              @click="openDetail(visit)"
            >
              <div class="visit-card-head">
                <div class="visit-no">{{ visit.visit_number }}</div>
                <q-badge :color="statusColor(visit.encounter_status)" class="visit-status">
                  {{ statusLabel(visit.encounter_status) }}
                </q-badge>
              </div>

              <div class="visit-patient">
                <q-icon name="person" size="18px" color="primary" class="visit-patient-icon" />
                <div class="visit-patient-text">
                  <div class="visit-patient-name">
                    {{ visit.patient_full_name || 'Pasien tidak diketahui' }}
                  </div>
                  <div class="visit-patient-meta">
                    RM {{ visit.medical_record_number || '—' }} · {{ visit.age_label || '—' }}
                  </div>
                </div>
              </div>

              <div class="visit-meta">
                <div class="row q-gutter-x-sm items-center">
                  <q-icon name="event" size="16px" color="unik-text-faint" />
                  <span class="visit-meta-text">
                    {{ formatDate(visit.visit_date) }} · {{ visit.registration_time }}
                  </span>
                </div>
                <div class="row q-gutter-x-sm items-center q-mt-xs">
                  <q-icon name="location_on" size="16px" color="unik-text-faint" />
                  <span class="visit-meta-text">{{
                    visit.poli?.nama_poli || 'Poli tidak diketahui'
                  }}</span>
                </div>
              </div>

              <q-btn
                flat
                round
                dense
                size="sm"
                color="primary"
                icon="medical_services"
                aria-label="Pemeriksaan"
                @click.stop="openExamination(visit)"
              >
                <q-tooltip>Pemeriksaan</q-tooltip>
              </q-btn>
            </div>
          </div>
        </q-infinite-scroll>
      </q-card>

      <div
        v-if="store.pagination.total > 0"
        class="row items-center justify-between q-pa-md text-caption text-unik-text-muted"
      >
        <span>Total {{ store.pagination.total }} kunjungan</span>
      </div>

      <q-dialog v-model="detailOpen">
        <q-card class="unik-card detail-dialog" style="min-width: 560px; max-width: 92vw">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">Detail Kunjungan</div>
            <q-btn flat round dense icon="close" @click="detailOpen = false" />
          </q-card-section>
          <q-card-section>
            <q-spinner-dots v-if="detailLoading" color="primary" size="28px" class="q-ma-auto" />
            <q-banner v-else-if="detailError" class="unik-alert-error rounded">
              {{ detailError }}
            </q-banner>
            <div v-else-if="detailData" class="detail-grid">
              <div>
                <div class="text-caption text-unik-text-muted">No. Kunjungan</div>
                <div>{{ detailData.visit_number || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Tanggal</div>
                <div v-if="isDateValid(detailData.visit_date)">
                  {{ formatDate(detailData.visit_date) }}
                </div>
                <div v-else>—</div>
                <div class="text-caption">
                  Daftar {{ detailData.registration_time || '—' }}
                </div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Pasien</div>
                <div>{{ detailData.patient_full_name || 'Pasien tidak diketahui' }}</div>
                <div class="text-caption">
                  RM {{ detailData.medical_record_number || '—' }} · {{ detailData.age_label || '—' }}
                </div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Poli</div>
                <div>{{ detailData.poli?.nama_poli || 'Poli tidak diketahui' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Status</div>
                <q-badge :color="statusColor(detailData.encounter_status)">
                  {{ statusLabel(detailData.encounter_status) }}
                </q-badge>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Diagnosis</div>
                <div>
                  {{ detailData.diagnoses.length ? detailData.diagnoses.map((d) => `${d.kode_icd ? d.kode_icd + ' ' : ''}${d.nama_diagnosa}`).join(', ') : '—' }}
                </div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Kontak</div>
                <div>{{ detailData.patient_phone || '—' }}</div>
              </div>
              <div v-if="detailData.patient_address">
                <div class="text-caption text-unik-text-muted">Alamat</div>
                <div>{{ detailData.patient_address }}</div>
              </div>
            </div>

            <div class="q-mt-md text-subtitle2 text-weight-bold">Identitas Pasien (BPJS/SatuSehat)</div>
            <div class="detail-grid q-mt-sm">
              <div>
                <div class="text-caption text-unik-text-muted">Jenis Kelamin</div>
                <div>{{ detailData.patient_gender === 'L' ? 'Laki-laki' : detailData.patient_gender === 'P' ? 'Perempuan' : '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Tempat Lahir</div>
                <div>{{ detailData.birth_place || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Tanggal Lahir</div>
                <div v-if="isDateValid(detailData.birth_date)">
                  {{ formatDate(detailData.birth_date) }}
                </div>
                <div v-else>—</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">NIK</div>
                <div>{{ detailData.patient_nik || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Email</div>
                <div>{{ detailData.patient_email || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">IHS / BPJS</div>
                <div>{{ detailData.ihs_number || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Status Perkawinan</div>
                <div>{{ detailData.marital_status || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Kewarganegaraan</div>
                <div>{{ detailData.citizenship || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Pekerjaan</div>
                <div>{{ detailData.occupation || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Pendidikan</div>
                <div>{{ detailData.education || '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Penyakit</div>
                <div>{{ detailData.deceased_boolean ? `Meninggal ${formatDate(detailData.deceased_date_time)}` : '—' }}</div>
              </div>
              <div>
                <div class="text-caption text-unik-text-muted">Pengurus</div>
                <div>
                  {{ detailData.responsible_person || '—' }}
                  <span v-if="detailData.responsible_person_relation" class="text-caption">
                    ({{ detailData.responsible_person_relation }})
                  </span>
                  <div v-if="detailData.responsible_person_phone" class="text-caption">
                    {{ detailData.responsible_person_phone }}
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
          <q-card-actions align="right">
            <q-btn label="Tutup" color="primary" flat @click="detailOpen = false" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="examOpen">
        <q-card class="unik-card exam-dialog" style="min-width: 640px; max-width: 94vw">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">Form Pemeriksaan</div>
            <q-btn flat round dense icon="close" :disable="examLoading" @click="examOpen = false" />
          </q-card-section>
          <q-card-section>
            <q-banner v-if="examFormError" class="unik-alert-error rounded q-mb-md">
              {{ examFormError }}
            </q-banner>
            <div class="row q-col-gutter-sm">
              <div class="col-6 col-md-4">
                <q-input v-model.number="examForm.vital_signs.systolic" outlined dense label="Sistolik" type="number" />
              </div>
              <div class="col-6 col-md-4">
                <q-input v-model.number="examForm.vital_signs.diastolic" outlined dense label="Diastolik" type="number" />
              </div>
              <div class="col-6 col-md-4">
                <q-input v-model.number="examForm.vital_signs.heart_rate" outlined dense label="Nadi" type="number" />
              </div>
              <div class="col-6 col-md-4">
                <q-input v-model.number="examForm.vital_signs.temperature" outlined dense label="Suhu (°C)" type="number" />
              </div>
              <div class="col-6 col-md-4">
                <q-input v-model.number="examForm.vital_signs.respiratory_rate" outlined dense label="RR" type="number" />
              </div>
              <div class="col-6 col-md-4">
                <q-input v-model.number="examForm.vital_signs.spo2" outlined dense label="SpO2 (%)" type="number" />
              </div>
            </div>
            <q-input
              v-model="examForm.subjective"
              outlined
              dense
              class="q-mt-md"
              label="Subjektif"
              type="textarea"
              rows="2"
            />
            <q-input
              v-model="examForm.objective"
              outlined
              dense
              class="q-mt-md"
              label="Objektif"
              type="textarea"
              rows="2"
            />
            <q-input
              v-model="examForm.assessment"
              outlined
              dense
              class="q-mt-md"
              label="Diagnosis"
              type="textarea"
              rows="2"
            />
            <q-select
              v-model="examForm.diagnoses"
              outlined
              dense
              multiple
              emit-value
              map-options
              :options="diagnosaOptions"
              option-value="id"
              option-label="nama_diagnosa"
              label="Diagnosis"
              class="q-mt-md"
            />
            <q-select
              v-model="examForm.procedures"
              outlined
              dense
              multiple
              emit-value
              map-options
              :options="tindakanOptions"
              option-value="id"
              option-label="nama_tindakan"
              label="Prosedur"
              class="q-mt-md"
            />
            <q-select
              v-model="examForm.prescriptions"
              outlined
              dense
              multiple
              emit-value
              map-options
              :options="obatOptions"
              option-value="id"
              option-label="nama_obat"
              label="Resep"
              class="q-mt-md"
            />
            <q-input
              v-model="examForm.plan"
              outlined
              dense
              class="q-mt-md"
              label="Rencana"
              type="textarea"
              rows="2"
            />
            <q-checkbox v-model="examForm.finish_encounter" label="Selesaikan kunjungan" class="q-mt-md" />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn label="Batal" flat @click="examOpen = false" />
            <q-btn
              label="Simpan"
              color="primary"
              :loading="examLoading"
              @click="saveExamination"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { usePelayananStore } from '@/stores/pelayanan/pelayanan'
import { errorMessage } from '@/utils/notify'
import { api } from '@/boot/axios'
import DateInput from '@/components/DateInput.vue'

const store = usePelayananStore()

const filters = reactive({
  search: '',
  visit_date_from: '',
  visit_date_to: '',
  poli_id: null,
  encounter_status: null,
})

const detailOpen = ref(false)
const detailLoading = ref(false)
const detailError = ref('')
const detailData = ref(null)

const examOpen = ref(false)
const examLoading = ref(false)
const examFormError = ref('')

const examForm = reactive({
  visit_id: null,
  vital_signs: {
    systolic: '',
    diastolic: '',
    heart_rate: '',
    temperature: '',
    respiratory_rate: '',
    spo2: '',
    weight: '',
    height: '',
  },
  subjective: '',
  objective: '',
  assessment: '',
  plan: '',
  diagnoses: [],
  procedures: [],
  prescriptions: [],
  finish_encounter: false,
})

const poliOptions = ref([])
const diagnosaOptions = ref([])
const tindakanOptions = ref([])
const tarifOptions = ref([])
const obatOptions = ref([])
const statusFilterOptions = [
  { label: 'Terjadwal', value: 'planned' },
  { label: 'Tiba', value: 'arrived' },
  { label: 'Dalam Proses', value: 'in-progress' },
  { label: 'Selesai', value: 'finished' },
]

const summaryCards = computed(() => [
  {
    label: 'Total',
    value: store.summary.total,
    icon: 'list_alt',
    toneClass: 'tone-total',
  },
  {
    label: 'Terjadwal',
    value: store.summary.planned,
    icon: 'event_available',
    toneClass: 'tone-planned',
  },
  {
    label: 'Tiba',
    value: store.summary.arrived,
    icon: 'done_outline',
    toneClass: 'tone-arrived',
  },
  {
    label: 'Dalam Proses',
    value: store.summary['in-progress'],
    icon: 'schedule',
    toneClass: 'tone-progress',
  },
  {
    label: 'Selesai',
    value: store.summary.finished,
    icon: 'check_circle',
    toneClass: 'tone-finished',
  },
])

const STATUS_LABELS = {
  planned: 'Terjadwal',
  arrived: 'Tiba',
  'in-progress': 'Dalam Proses',
  finished: 'Selesai',
}

function statusColor(status) {
  switch (status) {
    case 'planned':
      return 'blue'
    case 'arrived':
      return 'primary'
    case 'in-progress':
      return 'orange'
    case 'finished':
      return 'positive'
    default:
      return 'grey'
  }
}

function statusLabel(status) {
  return STATUS_LABELS[status] || status || 'Unknown'
}

function isDateValid(value) {
  if (value === null || value === undefined || value === '') return false
  const date = value instanceof Date ? value : new Date(value)
  return !Number.isNaN(date.getTime())
}

function formatDate(value) {
  if (value === null || value === undefined || value === '') return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date)
  } catch {
    return '—'
  }
}

function loadPage() {
  store.fetchVisits({
    reset: true,
    search: filters.search,
    visit_date_from: filters.visit_date_from,
    visit_date_to: filters.visit_date_to,
    poli_id: filters.poli_id,
    encounter_status: filters.encounter_status,
  })
}

function onInfiniteLoad(_index, done) {
  store.fetchVisits({
    reset: false,
    search: filters.search,
    visit_date_from: filters.visit_date_from,
    visit_date_to: filters.visit_date_to,
    poli_id: filters.poli_id,
    encounter_status: filters.encounter_status,
  }).catch(() => {}).finally(() => {
    done(!store.hasMore)
  })
}

function normalizeDetail(raw) {
  if (!raw) return null
  const patient = raw.patient ?? {}
  return {
    id: raw.id,
    visit_number: raw.visit_number,
    // accept both raw model (datetime/string) and mapped list shape
    visit_date: raw.visit_date,
    registration_time: raw.registration_time,
    visit_type: raw.visit_type,
    visit_method: raw.visit_method,
    registration_status: raw.registration_status,
    encounter_status: raw.encounter_status,
    medical_record_number: raw.medical_record_number ?? patient.medical_record_number,
    patient_full_name: raw.patient_full_name ?? patient.name,
    patient_nik: raw.patient_nik ?? patient.nik,
    patient_nik_masked: raw.patient_nik_masked,
    patient_gender: raw.patient_gender ?? patient.gender,
    age_label: raw.age_label ?? patient.age_label,
    chief_complaint: raw.chief_complaint ?? patient.chief_complaint,
    birth_place: raw.birth_place ?? patient.birth_place,
    birth_date: raw.birth_date ?? patient.birth_date,
    marital_status: raw.marital_status ?? patient.marital_status,
    citizenship: raw.citizenship ?? patient.citizenship,
    ihs_number: raw.ihs_number ?? patient.ihs_number,
    occupation: raw.occupation ?? patient.occupation,
    education: raw.education ?? patient.education,
    responsible_person: raw.responsible_person ?? patient.responsible_person,
    responsible_person_relation: raw.responsible_person_relation ?? patient.responsible_person_relation,
    responsible_person_phone: raw.responsible_person_phone ?? patient.responsible_person_phone,
    deceased_boolean: raw.deceased_boolean ?? patient.deceased_boolean ?? false,
    deceased_date_time: raw.deceased_date_time ?? patient.deceased_date_time ?? null,
    patient_phone: raw.patient_phone ?? patient.phone,
    patient_address: raw.patient_address ?? patient.address,
    poli: raw.poli ?? null,
    practitioner: raw.practitioner ?? null,
    payer: raw.payer ?? null,
    examination: raw.examination ?? null,
    diagnoses: (raw.diagnoses || []).map((d) => ({
      id: d.id ?? d.diagnosa_id,
      nama_diagnosa: d.nama_diagnosa ?? d.name ?? '',
      kode_icd: d.kode_icd ?? '',
    })),
    procedures: (raw.procedures || []).map((p) => ({
      id: p.id ?? p.tindakan_id,
      nama_tindakan: p.nama_tindakan ?? p.name ?? '',
      kode_icd9: p.kode_icd9 ?? '',
    })),
    prescriptions: (raw.prescriptions || []).map((p) => ({
      id: p.id ?? p.obat_id,
      nama_obat: p.nama_obat ?? p.name ?? '',
      satuan: p.satuan ?? '',
    })),
  }
}

async function openDetail(row) {
  detailOpen.value = true
  detailLoading.value = true
  detailError.value = ''
  detailData.value = null
  try {
    detailData.value = normalizeDetail(await store.fetchDetail(row.id))
  } catch (error) {
    detailError.value = errorMessage(error, 'Detail kunjungan gagal dimuat.')
  } finally {
    detailLoading.value = false
  }
}

async function saveExamination() {
  if (!examOpen.value) return
  examLoading.value = true
  examFormError.value = ''
  try {
    const visitId = examForm.visit_id
    await store.saveExamination(visitId, {
      vital_signs: examForm.vital_signs,
      subjective: examForm.subjective,
      objective: examForm.objective,
      assessment: examForm.assessment,
      plan: examForm.plan,
      diagnoses: examForm.diagnoses.map((id) => ({
        diagnosa_id: id,
        jenis: 'primary',
        catatan: null,
      })),
      procedures: examForm.procedures.map((id) => ({
        tindakan_id: id,
        jumlah: 1,
        catatan: null,
      })),
      prescriptions: examForm.prescriptions.map((id) => ({
        obat_id: id,
        jumlah: 1,
        aturan_pakai: '',
        catatan: null,
      })),
      finish_encounter: examForm.finish_encounter,
    })
    examOpen.value = false
  } catch (error) {
    examFormError.value = errorMessage(error, 'Pemeriksaan gagal disimpan.')
  } finally {
    examLoading.value = false
  }
}

async function openExamination(visit) {
  examOpen.value = true
  examLoading.value = true
  examFormError.value = ''
  examForm.visit_id = visit.id
  examForm.diagnoses = []
  examForm.procedures = []
  examForm.prescriptions = []
  examForm.vital_signs = {
    systolic: '',
    diastolic: '',
    heart_rate: '',
    temperature: '',
    respiratory_rate: '',
    spo2: '',
    weight: '',
    height: '',
  }
  examForm.subjective = ''
  examForm.objective = ''
  examForm.assessment = ''
  examForm.plan = ''
  examForm.finish_encounter = false

  try {
    const detail = await store.fetchDetail(visit.id)
    const exam = detail?.examination ?? detail
    examForm.subjective = exam?.subjective || ''
    examForm.objective = exam?.objective || ''
    examForm.assessment = exam?.assessment || ''
    examForm.plan = exam?.plan || ''
    examForm.finish_encounter = detail?.encounter_status === 'finished'
    const examination = exam?.vital_signs ? exam : (detail?.examination ?? null)
    if (examination?.vital_signs) {
      examForm.vital_signs = {
        systolic: examination.vital_signs.systolic ?? '',
        diastolic: examination.vital_signs.diastolic ?? '',
        heart_rate: examination.vital_signs.heart_rate ?? '',
        temperature: examination.vital_signs.temperature ?? '',
        respiratory_rate: examination.vital_signs.respiratory_rate ?? '',
        spo2: examination.vital_signs.spo2 ?? '',
        weight: examination.vital_signs.weight ?? '',
        height: examination.vital_signs.height ?? '',
      }
    }
    examForm.diagnoses = (detail?.diagnoses || []).map((d) => d.id ?? d.diagnosa_id).filter(Boolean)
    examForm.procedures = (detail?.procedures || []).map((p) => p.id ?? p.tindakan_id).filter(Boolean)
    examForm.prescriptions = (detail?.prescriptions || []).map((p) => p.id ?? p.obat_id).filter(Boolean)
  } catch (error) {
    examFormError.value = errorMessage(error, 'Data pemeriksaan gagal dimuat.')
    examOpen.value = false
  } finally {
    examLoading.value = false
  }
}

onMounted(() => {
  loadPage()

  // Fetch options if not loaded
  if (poliOptions.value.length === 0) {
    // Fetch poli options
    api.get('/master/poli', { params: { is_active: true, per_page: 100 } })
      .then((resp) => {
        poliOptions.value = resp.data.data || resp.data
      })
      .catch(() => {})

    // Fetch diagnosa options
    api.get('/master/diagnosa', { params: { is_active: true, per_page: 100 } })
      .then((resp) => {
        diagnosaOptions.value = resp.data.data || resp.data
      })
      .catch(() => {})

    // Fetch tindakan options
    api.get('/master/tindakan', { params: { is_active: true, per_page: 100 } })
      .then((resp) => {
        tindakanOptions.value = resp.data.data || resp.data
      })
      .catch(() => {})

    // Fetch tarif options
    api.get('/master/tarif', { params: { is_active: true, per_page: 100 } })
      .then((resp) => {
        tarifOptions.value = resp.data.data || resp.data
      })
      .catch(() => {})

    // Fetch obat options
    api.get('/master/obat', { params: { is_active: true, per_page: 100 } })
      .then((resp) => {
        obatOptions.value = resp.data.data || resp.data
      })
      .catch(() => {})
  }
})
</script>

<style scoped lang="scss">
.pelayanan-page {
  background: var(--unik-bg);
}

.pelayanan-breadcrumbs {
  margin-bottom: 18px;
  color: var(--unik-text-muted);
  font-size: 0.85rem;
  font-weight: 600;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.unik-page-title {
  margin: 0;
  color: var(--unik-text);
  font-size: 1.7rem;
  font-weight: 800;
  line-height: 1.2;
}

.unik-page-subtitle {
  margin: 4px 0 0;
  color: var(--unik-text-muted);
  font-size: 0.92rem;
}

.unik-card {
  border-radius: 14px;
  border-color: var(--unik-border);
  background: var(--unik-surface);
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

.bg-unik-action-soft {
  background: var(--unik-action-soft);
}
.bg-unik-positive-soft {
  background: var(--unik-positive-soft);
}
.bg-unik-info-soft {
  background: var(--unik-info-soft);
}
.text-primary {
  color: var(--unik-action);
}
.text-positive {
  color: var(--unik-positive-strong);
}
.text-unik-info-strong {
  color: var(--unik-info-strong);
}

.detail-body {
  max-height: 75vh;
  overflow-y: auto;
  padding-right: 4px;
}

.detail-scroll {
  padding: 4px 2px 12px;
}

.visit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  padding: 16px;
  align-items: stretch;
}

.visit-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  cursor: pointer;
  transition:
    box-shadow 0.15s ease,
    transform 0.15s ease,
    border-color 0.15s ease;
}

.visit-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(16, 42, 67, 0.12);
  border-color: var(--unik-action);
}

.visit-card:active {
  transform: translateY(0);
}

.visit-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.visit-no {
  color: var(--unik-text);
  font-size: 0.95rem;
  font-weight: 800;
}

.visit-status {
  flex: 0 0 auto;
  white-space: nowrap;
}

.visit-patient {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--unik-bg);
}

.visit-patient-icon {
  flex: 0 0 auto;
  margin-top: 2px;
}

.visit-patient-text {
  min-width: 0;
}

.visit-patient-name {
  color: var(--unik-text);
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.3;
}

.visit-patient-meta {
  margin-top: 2px;
  color: var(--unik-text-muted);
  font-size: 0.78rem;
}

.visit-meta {
  display: grid;
  gap: 6px;
  color: var(--unik-text);
  font-size: 0.85rem;
}

.visit-meta-text {
  min-width: 0;
  word-break: break-word;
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

.detail-grid > div:first-child,
.detail-grid > div:nth-child(6) {
  grid-column: 1;
}

.tone-total,
.tone-planned,
.tone-arrived,
.tone-progress,
.tone-finished {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  flex: 0 0 auto;
}

.tone-total {
  background: var(--unik-info-soft);
  color: var(--unik-info-strong);
}

.tone-planned {
  background: rgba(59, 130, 246, 0.12);
  color: #1d4ed8;
}

.tone-arrived {
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
}

.tone-progress {
  background: rgba(245, 158, 11, 0.15);
  color: #b45309;
}

.tone-finished {
  background: rgba(16, 185, 129, 0.15);
  color: #047857;
}

.detail-grid > div:nth-child(2),
.detail-grid > div:nth-child(3),
.detail-grid > div:nth-child(4),
.detail-grid > div:nth-child(5) {
  grid-column: 2;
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

.detail-section {
  height: 100%;
}

.examination-detail {
  display: grid;
  gap: 10px;
}

.examination-row {
  display: grid;
  grid-template-columns: 130px 1fr;
  gap: 12px;
  align-items: start;
}

.examination-label {
  color: var(--unik-text-muted);
  font-size: 0.85rem;
  font-weight: 600;
}

.examination-value {
  color: var(--unik-text);
  font-size: 0.88rem;
  word-break: break-word;
}

@media (max-width: 767px) {
  .visit-grid {
    grid-template-columns: 1fr;
    padding: 12px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
    gap: 2px;
  }

  .detail-grid dt {
    margin-top: 8px;
  }

  .examination-row {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>