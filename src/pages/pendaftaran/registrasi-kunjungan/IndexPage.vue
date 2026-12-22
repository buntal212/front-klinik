<template>
  <q-page class="registration-page">
    <main class="registration-shell unik-page-container">
      <q-breadcrumbs class="registration-crumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Pendaftaran" />
        <q-breadcrumbs-el label="Registrasi Kunjungan" />
      </q-breadcrumbs>

      <header class="page-heading">
        <div>
          <div class="eyebrow">PENDAFTARAN PASIEN</div>
          <h1>Registrasi kunjungan</h1>
          <p>Temukan pasien atau daftarkan pasien baru, lalu lengkapi tujuan kunjungannya.</p>
        </div>
        <q-chip v-if="selectedPatient" color="unik-action-soft" text-color="primary" icon="badge">
          {{ selectedPatient.medical_record_number }}
        </q-chip>
      </header>

      <q-stepper v-model="step" flat bordered color="primary" animated class="registration-stepper">
        <q-step :name="1" title="Pasien" icon="person_search" :done="step > 1">
          <PatientSearchStep
            v-model:query="searchText"
            :loading="searching"
            :searched="searched"
            :error="searchError"
            :patients="results"
            :selecting-id="selectingId"
            :can-continue="Boolean(selectedPatient || isNewPatient)"
            @search="searchPatients"
            @new-patient="startNewPatient"
            @select="selectPatient"
            @continue="step = 2"
          />
        </q-step>

        <q-step :name="2" title="Identitas" icon="badge" :done="step > 2">
          <PatientIdentityForm
            :identity="identity"
            :patient="selectedPatient"
            :changed="identityChanged"
            :valid="identityValid"
            @field-change="updateIdentityField"
            @back="step = 1"
            @next="step = 3"
          />
        </q-step>

        <q-step :name="3" title="Demografi" icon="contact_page" :done="step > 3">
          <section class="step-content">
            <div class="section-title">
              <div>
                <h2>Demografi saat kunjungan</h2>
                <p>Umur dihitung otomatis dari tanggal lahir dan tanggal kunjungan.</p>
              </div>
            </div>

            <div class="age-strip">
              <q-icon name="event" />
              <span>Umur pada {{ formatDate(visit.visit_date) }}:</span>
              <strong>{{ ageLabel }}</strong>
            </div>

            <div class="form-grid">
              <q-select
                v-model="demographics.marital_status"
                outlined
                emit-value
                map-options
                label="Status pernikahan"
                :options="maritalOptions"
              />
              <q-input
                v-model.trim="demographics.phone"
                outlined
                label="Nomor telepon"
                inputmode="tel"
              />
              <q-input v-model.trim="demographics.email" outlined label="Email" type="email" />
              <q-select
                v-model="demographics.religion"
                outlined
                clearable
                :options="religionOptions"
                label="Agama"
              />
              <q-input v-model.trim="demographics.occupation" outlined label="Pekerjaan" />
              <q-select
                v-model="demographics.education"
                outlined
                emit-value
                map-options
                option-value="nama"
                option-label="nama"
                label="Pendidikan"
                :options="store.options.education"
                clearable
              />
            </div>

            <div class="subsection-heading">
              <q-icon name="home" />
              <div><strong>Alamat</strong><span>Alamat tempat tinggal pasien saat ini.</span></div>
            </div>
            <div class="form-grid address-grid">
              <q-input v-model="demographics.address" outlined label="Alamat" class="span-2" />
              <q-input v-model.trim="demographics.rt" outlined label="RT" />
              <q-input v-model.trim="demographics.rw" outlined label="RW" />
              <RegionSearchSelect
                v-model="demographics.province_id"
                level="provinsi"
                label="Provinsi"
                :selected-option="selectedRegions.province"
                @select-item="onSelectProvince"
              />
              <RegionSearchSelect
                v-model="demographics.regency_id"
                level="kabupaten"
                label="Kabupaten/Kota"
                :parent-params="
                  demographics.province_id ? { provinsi_kode: demographics.province_id } : {}
                "
                :selected-option="selectedRegions.city"
                @select-item="onSelectCity"
              />
              <RegionSearchSelect
                v-model="demographics.district_id"
                level="kecamatan"
                label="Kecamatan"
                :parent-params="
                  demographics.regency_id
                    ? { kabupaten_kode: demographics.regency_id }
                    : demographics.province_id
                      ? { provinsi_kode: demographics.province_id }
                      : {}
                "
                :selected-option="selectedRegions.district"
                @select-item="onSelectDistrict"
              />
              <RegionSearchSelect
                v-model="demographics.village_id"
                level="kelurahan"
                label="Desa/Kelurahan"
                :parent-params="
                  demographics.district_id
                    ? { kecamatan_kode: demographics.district_id }
                    : demographics.regency_id
                      ? { kabupaten_kode: demographics.regency_id }
                      : demographics.province_id
                        ? { provinsi_kode: demographics.province_id }
                        : {}
                "
                :selected-option="selectedRegions.village"
                @select-item="onSelectVillage"
              />
              <q-input v-model.trim="demographics.postal_code" outlined label="Kode pos" />
            </div>

            <div class="subsection-heading">
              <q-icon name="support_agent" />
              <div>
                <strong>Penanggung jawab</strong
                ><span>Kontak keluarga atau pendamping pasien.</span>
              </div>
            </div>
            <div class="form-grid">
              <q-input
                v-model="demographics.responsible_person"
                outlined
                label="Nama penanggung jawab"
              />
              <q-input
                v-model="demographics.responsible_person_relation"
                outlined
                label="Hubungan"
              />
              <q-input
                v-model.trim="demographics.responsible_person_phone"
                outlined
                label="Nomor telepon penanggung jawab"
                inputmode="tel"
              />
            </div>

            <q-banner v-if="selectedPatient" rounded class="master-update-banner">
              <q-icon name="sync" />
              <span
                >Data kunjungan selalu disimpan sebagai snapshot. Centang agar data induk pasien
                ikut diperbarui.</span
              >
              <q-space />
              <q-checkbox v-model="updateMaster" label="Perbarui master pasien" />
            </q-banner>

            <div class="step-actions">
              <q-btn flat no-caps label="Kembali" icon="arrow_back" @click="step = 2" />
              <q-space />
              <q-btn
                color="primary"
                unelevated
                no-caps
                label="Lanjut ke kunjungan"
                icon-right="arrow_forward"
                @click="step = 4"
              />
            </div>
          </section>
        </q-step>

        <q-step :name="4" title="Kunjungan" icon="event_note">
          <VisitDetailsForm
            :visit="visit"
            :options="store.options"
            :error="saveError"
            :valid="visitValid"
            :birth-date="identity.birth_date"
            @field-change="updateVisitField"
            @back="step = 3"
            @next="step = 5"
          />
        </q-step>

        <q-step :name="5" title="Konfirmasi" icon="task_alt">
          <section class="step-content">
            <div class="section-title">
              <div>
                <h2>Periksa ringkasan</h2>
                <p>Pastikan data pasien dan tujuan kunjungan sudah sesuai.</p>
              </div>
            </div>
            <RegistrationReview :sections="reviewSections" />
            <q-banner v-if="saveError" rounded class="unik-alert-error q-mt-md">{{
              saveError
            }}</q-banner>
            <div class="step-actions">
              <q-btn flat no-caps label="Ubah data" icon="arrow_back" @click="step = 4" />
              <q-space />
              <q-btn
                color="primary"
                unelevated
                no-caps
                icon="save"
                label="Simpan pendaftaran"
                :loading="saving"
                @click="save"
              />
            </div>
          </section>
        </q-step>
      </q-stepper>

      <q-dialog v-model="successOpen" persistent>
        <q-card class="success-dialog">
          <q-card-section class="text-center q-pt-xl">
            <q-avatar
              size="64px"
              color="unik-positive-soft"
              text-color="positive"
              icon="task_alt"
            />
            <h2>Pendaftaran berhasil</h2>
            <p>Data kunjungan dan snapshot demografi telah tersimpan.</p>
            <div class="visit-number">{{ savedVisit?.visit_number }}</div>
          </q-card-section>
          <q-card-actions align="center" class="q-pb-lg">
            <q-btn
              color="primary"
              unelevated
              no-caps
              label="Daftarkan kunjungan berikutnya"
              icon="add"
              @click="resetForm"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </main>
  </q-page>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, reactive, ref } from 'vue'
import { errorMessage, notifyError, notifyErrorFrom } from '@/utils/notify'
import { useRegistrasiKunjunganStore } from '@/stores/pendaftaran/registrasiKunjungan'
import { ageLabel as formatAge } from '@/utils/age'

const RegionSearchSelect = defineAsyncComponent(() => import('@/components/RegionSearchSelect.vue'))
const PatientSearchStep = defineAsyncComponent(() => import('./comp/PatientSearchStep.vue'))
const PatientIdentityForm = defineAsyncComponent(() => import('./comp/PatientIdentityForm.vue'))
const VisitDetailsForm = defineAsyncComponent(() => import('./comp/VisitDetailsForm.vue'))
const RegistrationReview = defineAsyncComponent(() => import('./comp/RegistrationReview.vue'))

const store = useRegistrasiKunjunganStore()

const step = ref(1)
const searchText = ref('')
const searching = ref(false)
const searched = ref(false)
const searchError = ref('')
const results = ref([])
const selectingId = ref(null)
const selectedPatient = ref(null)
const isNewPatient = ref(false)
const updateMaster = ref(false)
const saving = ref(false)
const saveError = ref('')
const successOpen = ref(false)
const savedVisit = ref(null)
const initialIdentity = ref(null)

const genderOptions = [
  { label: 'Laki-laki', value: 'male' },
  { label: 'Perempuan', value: 'female' },
  { label: 'Lainnya', value: 'other' },
  { label: 'Tidak diketahui', value: 'unknown' },
]
const maritalOptions = [
  { label: 'Belum menikah', value: 'unmarried' },
  { label: 'Menikah', value: 'married' },
  { label: 'Cerai', value: 'divorced' },
  { label: 'Janda/Duda', value: 'widowed' },
  { label: 'Tidak diketahui', value: 'unknown' },
]
const visitTypeOptions = [
  { label: 'Kunjungan baru', value: 'new' },
  { label: 'Kunjungan ulang', value: 'follow_up' },
  { label: 'Lainnya', value: 'other' },
]
const visitMethodOptions = [
  { label: 'Datang langsung', value: 'walk_in' },
  { label: 'Rujukan', value: 'referral' },
  { label: 'Gawat darurat', value: 'emergency' },
  { label: 'Lainnya', value: 'other' },
]
const religionOptions = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya']

const emptyIdentity = () => ({
  nik: '',
  ihs_number: '',
  name: '',
  gender: '',
  birth_place: '',
  birth_date: '',
})
const emptyDemographics = () => ({
  marital_status: null,
  phone: '',
  email: '',
  religion: null,
  occupation: '',
  education: null,
  address: '',
  rt: '',
  rw: '',
  province_id: null,
  regency_id: null,
  district_id: null,
  village_id: null,
  postal_code: '',
  responsible_person: '',
  responsible_person_relation: '',
  responsible_person_phone: '',
})

const identity = reactive(emptyIdentity())
const demographics = reactive(emptyDemographics())
const visit = reactive({
  visit_date: new Date().toISOString().slice(0, 10),
  registration_time: new Date().toTimeString().slice(0, 5),
  visit_type: 'new',
  visit_method: 'walk_in',
  poli_id: null,
  practitioner_id: null,
  sistem_bayar_id: null,
  insurance_number: '',
  referral_number: '',
  chief_complaint: '',
})
const selectedRegions = reactive({ province: null, city: null, district: null, village: null })

const identityValid = computed(() =>
  Boolean(
    /^\d{16}$/.test(String(identity.nik ?? '')) &&
    identity.name.trim() &&
    identity.gender &&
    identity.birth_date,
  ),
)
const visitValid = computed(() =>
  Boolean(
    visit.visit_date &&
    visit.registration_time &&
    visit.poli_id &&
    visit.practitioner_id &&
    visit.sistem_bayar_id,
  ),
)
const identityChanged = computed(() =>
  Boolean(
    selectedPatient.value &&
    initialIdentity.value &&
    ['nik', 'name', 'gender', 'birth_place', 'birth_date'].some(
      (key) => String(identity[key] ?? '') !== String(initialIdentity.value[key] ?? ''),
    ),
  ),
)
const ageLabel = computed(() => formatAge(identity.birth_date, visit.visit_date))

function genderLabel(value) {
  return genderOptions.find((item) => item.value === value)?.label ?? '—'
}
function maritalLabel(value) {
  return maritalOptions.find((item) => item.value === value)?.label ?? '—'
}
function optionLabel(options, value, field) {
  return options.find((item) => item.id === value)?.[field] ?? '—'
}
function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

const reviewSections = computed(() => [
  {
    title: 'Identitas',
    icon: 'badge',
    rows: [
      { label: 'NIK', value: identity.nik || 'Belum ada' },
      { label: 'Nama', value: identity.name },
      { label: 'Jenis kelamin', value: genderLabel(identity.gender) },
      { label: 'Tempat lahir', value: identity.birth_place },
      { label: 'Tanggal lahir', value: formatDate(identity.birth_date) },
      { label: 'Umur saat kunjungan', value: ageLabel.value },
    ],
  },
  {
    title: 'Demografi',
    icon: 'contact_page',
    rows: [
      { label: 'Status pernikahan', value: maritalLabel(demographics.marital_status) },
      { label: 'Telepon', value: demographics.phone },
      { label: 'Email', value: demographics.email },
      { label: 'Agama', value: demographics.religion },
      { label: 'Pekerjaan', value: demographics.occupation },
      { label: 'Pendidikan', value: demographics.education },
    ],
  },
  {
    title: 'Alamat',
    icon: 'home',
    rows: [
      { label: 'Alamat', value: demographics.address },
      { label: 'RT/RW', value: [demographics.rt, demographics.rw].filter(Boolean).join(' / ') },
      { label: 'Provinsi', value: selectedRegions.province?.nama ?? '—' },
      { label: 'Kabupaten/Kota', value: selectedRegions.city?.nama ?? '—' },
      { label: 'Kecamatan', value: selectedRegions.district?.nama ?? '—' },
      { label: 'Desa/Kelurahan', value: selectedRegions.village?.nama ?? '—' },
      { label: 'Kode pos', value: demographics.postal_code },
    ],
  },
  {
    title: 'Penanggung jawab',
    icon: 'support_agent',
    rows: [
      { label: 'Nama', value: demographics.responsible_person },
      { label: 'Hubungan', value: demographics.responsible_person_relation },
      { label: 'Telepon', value: demographics.responsible_person_phone },
    ],
  },
  {
    title: 'Kunjungan',
    icon: 'event_note',
    rows: [
      { label: 'Tanggal', value: formatDate(visit.visit_date) },
      { label: 'Jam', value: visit.registration_time },
      { label: 'Poli', value: optionLabel(store.options.polis, visit.poli_id, 'nama_poli') },
      { label: 'Dokter', value: optionLabel(store.options.doctors, visit.practitioner_id, 'name') },
      {
        label: 'Jenis kunjungan',
        value: visitTypeOptions.find((item) => item.value === visit.visit_type)?.label ?? '—',
      },
      {
        label: 'Cara kunjungan',
        value: visitMethodOptions.find((item) => item.value === visit.visit_method)?.label ?? '—',
      },
      {
        label: 'Penjamin',
        value: optionLabel(store.options.payers, visit.sistem_bayar_id, 'nama_sistem_bayar'),
      },
      { label: 'Nomor kartu', value: visit.insurance_number },
    ],
  },
])

function resetIdentity() {
  Object.assign(identity, emptyIdentity())
}
function resetDemographics() {
  Object.assign(demographics, emptyDemographics())
}
function updateIdentityField(field, value) {
  identity[field] = value
}
function updateVisitField(field, value) {
  visit[field] = value
}
function startNewPatient() {
  selectedPatient.value = null
  isNewPatient.value = true
  initialIdentity.value = null
  updateMaster.value = false
  resetIdentity()
  resetDemographics()
  selectedRegions.province = null
  selectedRegions.city = null
  selectedRegions.district = null
  selectedRegions.village = null
  step.value = 2
}
async function searchPatients() {
  if (searchText.value.trim().length < 2) {
    searchError.value = 'Masukkan minimal dua karakter untuk mencari pasien.'
    return
  }
  searching.value = true
  searchError.value = ''
  searched.value = true
  try {
    results.value = await store.searchPatients(searchText.value.trim())
  } catch (error) {
    searchError.value = errorMessage(error, 'Pencarian pasien belum dapat dilakukan.')
  } finally {
    searching.value = false
  }
}
async function selectPatient(patient) {
  selectingId.value = patient.id
  try {
    const detail = await store.fetchPatient(patient.id)
    const saved = detail.patient ?? {}
    selectedPatient.value = patient
    isNewPatient.value = false
    updateMaster.value = false
    Object.assign(identity, {
      nik: saved.nik ?? '',
      ihs_number: saved.ihs_number ?? '',
      name: detail.name ?? '',
      gender: detail.gender ?? '',
      birth_place: detail.birth_place ?? '',
      birth_date: detail.birth_date ?? '',
    })
    initialIdentity.value = { ...identity }
    Object.assign(demographics, {
      ...emptyDemographics(),
      marital_status: saved.marital_status ?? null,
      phone: saved.phone ?? '',
      email: saved.email ?? '',
      religion: saved.religion ?? null,
      occupation: saved.occupation ?? '',
      education: saved.education ?? null,
      address: saved.address ?? '',
      rt: saved.rt ?? '',
      rw: saved.rw ?? '',
      province_id: saved.province_id ?? null,
      regency_id: saved.regency_id ?? null,
      district_id: saved.district_id ?? null,
      village_id: saved.village_id ?? null,
      postal_code: saved.postal_code ?? '',
      responsible_person: saved.responsible_person ?? '',
      responsible_person_relation: saved.responsible_person_relation ?? '',
      responsible_person_phone: saved.responsible_person_phone ?? '',
    })
    await loadExistingRegions()
    step.value = 2
  } catch (error) {
    notifyErrorFrom(error, 'Data pasien belum dapat dimuat.')
  } finally {
    selectingId.value = null
  }
}
function onSelectProvince(item) {
  selectedRegions.province = item
  demographics.regency_id = null
  demographics.district_id = null
  demographics.village_id = null
  selectedRegions.city = null
  selectedRegions.district = null
  selectedRegions.village = null
}

function onSelectCity(item) {
  selectedRegions.city = item
  if (item?.provinsi && !demographics.province_id) {
    demographics.province_id = item.provinsi.kode
    selectedRegions.province = item.provinsi
  }
  demographics.district_id = null
  demographics.village_id = null
  selectedRegions.district = null
  selectedRegions.village = null
}

function onSelectDistrict(item) {
  selectedRegions.district = item
  if (item?.kabupaten) {
    if (!demographics.regency_id) {
      demographics.regency_id = item.kabupaten.kode
      selectedRegions.city = item.kabupaten
    }
    if (item.kabupaten.provinsi && !demographics.province_id) {
      demographics.province_id = item.kabupaten.provinsi.kode
      selectedRegions.province = item.kabupaten.provinsi
    }
  }
  demographics.village_id = null
  selectedRegions.village = null
}

function onSelectVillage(item) {
  selectedRegions.village = item
  if (item?.kecamatan) {
    if (!demographics.district_id) {
      demographics.district_id = item.kecamatan.kode
      selectedRegions.district = item.kecamatan
    }
    if (item.kecamatan.kabupaten && !demographics.regency_id) {
      demographics.regency_id = item.kecamatan.kabupaten.kode
      selectedRegions.city = item.kecamatan.kabupaten
    }
    if (item.kecamatan.kabupaten?.provinsi && !demographics.province_id) {
      demographics.province_id = item.kecamatan.kabupaten.provinsi.kode
      selectedRegions.province = item.kecamatan.kabupaten.provinsi
    }
  }
}

async function fetchRegionByCode(level, code) {
  if (!code) return null
  try {
    const items = await store.fetchRegion(level, { search: code, per_page: 25 })
    return items.find((item) => item.kode === code) ?? null
  } catch {
    return null
  }
}

async function loadExistingRegions() {
  const [province, city, district, village] = await Promise.all([
    fetchRegionByCode('provinsi', demographics.province_id),
    fetchRegionByCode('kabupaten', demographics.regency_id),
    fetchRegionByCode('kecamatan', demographics.district_id),
    fetchRegionByCode('kelurahan', demographics.village_id),
  ])
  selectedRegions.province = province
  selectedRegions.city = city
  selectedRegions.district = district
  selectedRegions.village = village
}
async function save() {
  saving.value = true
  saveError.value = ''
  try {
    const payload = {
      patient_id: selectedPatient.value?.id ?? null,
      update_master: Boolean(selectedPatient.value && updateMaster.value),
      patient: { ...identity, ...demographics },
      visit: { ...visit },
    }
    savedVisit.value = await store.saveRegistration(payload)
    successOpen.value = true
  } catch (error) {
    saveError.value = errorMessage(
      error,
      'Pendaftaran belum berhasil disimpan. Periksa koneksi dan data yang wajib diisi.',
    )
    notifyError(saveError.value)
  } finally {
    saving.value = false
  }
}
function resetForm() {
  successOpen.value = false
  savedVisit.value = null
  selectedPatient.value = null
  isNewPatient.value = false
  updateMaster.value = false
  initialIdentity.value = null
  step.value = 1
  searchText.value = ''
  results.value = []
  searched.value = false
  resetIdentity()
  resetDemographics()
  selectedRegions.province = null
  selectedRegions.city = null
  selectedRegions.district = null
  selectedRegions.village = null
  Object.assign(visit, {
    visit_date: new Date().toISOString().slice(0, 10),
    registration_time: new Date().toTimeString().slice(0, 5),
    visit_type: 'new',
    visit_method: 'walk_in',
    poli_id: null,
    practitioner_id: null,
    sistem_bayar_id: null,
    insurance_number: '',
    referral_number: '',
    chief_complaint: '',
  })
}

onMounted(async () => {
  try {
    await store.fetchOptions()
  } catch {
    notifyError('Data poli, dokter, penjamin, atau wilayah belum dapat dimuat.')
  }
})
</script>

<style scoped lang="scss">
.registration-page {
  min-height: 100%;
  background: var(--unik-bg);
}
.registration-shell {
  max-width: 1440px;
  margin: 0 auto;
}
.registration-crumbs {
  margin-bottom: 18px;
  color: var(--unik-text-muted);
  font-size: 0.85rem;
  font-weight: 600;
}
.page-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
}
.eyebrow {
  color: var(--unik-action);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.1em;
}
.page-heading h1 {
  margin: 5px 0;
  color: var(--unik-text);
  font-size: 1.7rem;
  font-weight: 800;
  line-height: 1.2;
}
.page-heading p,
.section-title p {
  margin: 0;
  color: var(--unik-text-muted);
  font-size: 0.92rem;
}
.registration-stepper {
  overflow: hidden;
  border-color: var(--unik-border);
  border-radius: var(--unik-radius-lg);
  background: var(--unik-surface);
}
.registration-stepper :deep(.q-stepper__step-inner) {
  padding: var(--unik-dialog-pad-y) var(--unik-dialog-pad-x) var(--unik-dialog-pad-x);
}
.step-content {
  padding: 4px 0 0;
}
.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--unik-form-gap);
  margin-bottom: 20px;
}
.section-title h2 {
  margin: 0 0 5px;
  color: var(--unik-text);
  font-size: 1.16rem;
  font-weight: 750;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--unik-form-gap);
}
.address-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.span-2 {
  grid-column: span 2;
}
.age-strip {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 20px;
  padding: 13px 15px;
  border: 1px solid var(--unik-border-strong);
  border-radius: 10px;
  background: var(--unik-action-tint);
  color: var(--unik-text-soft);
  font-size: 0.9rem;
}
.age-strip strong {
  color: var(--unik-action);
}
.subsection-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 26px 0 14px;
  color: var(--unik-action);
}
.subsection-heading div {
  display: grid;
  gap: 2px;
}
.subsection-heading strong {
  color: var(--unik-text);
  font-size: 0.94rem;
}
.subsection-heading span {
  color: var(--unik-text-muted);
  font-size: 0.8rem;
}
.master-update-banner {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 20px;
  background: var(--unik-surface-hover);
  color: var(--unik-text-soft);
}
.step-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid var(--unik-border-soft);
}
.success-dialog {
  width: 440px;
  max-width: 92vw;
  border-radius: 16px;
}
.success-dialog h2 {
  margin: 18px 0 5px;
  color: var(--unik-text);
  font-size: 1.35rem;
}
.success-dialog p {
  color: var(--unik-text-muted);
}
.visit-number {
  display: inline-flex;
  margin-top: 8px;
  padding: 10px 16px;
  border-radius: 8px;
  background: var(--unik-action-soft);
  color: var(--unik-action-strong);
  font-weight: 800;
  letter-spacing: 0.03em;
}
@media (max-width: 900px) {
  .address-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 650px) {
  .page-heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .form-grid,
  .address-grid {
    grid-template-columns: 1fr;
  }
  .span-2 {
    grid-column: auto;
  }
  .step-actions {
    flex-wrap: wrap;
  }
  .master-update-banner {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .master-update-banner :deep(.q-space) {
    display: none;
  }
  .registration-stepper :deep(.q-stepper__header) {
    flex-wrap: nowrap;
    padding: 0 8px;
  }
  .registration-stepper :deep(.q-stepper__tab) {
    min-width: 0;
    flex: 0 1 auto;
    padding: 14px 6px;
  }
  .registration-stepper :deep(.q-stepper__tab--active) {
    flex: 1 0 auto;
  }
  .registration-stepper :deep(.q-stepper__tab:not(.q-stepper__tab--active) .q-stepper__label) {
    display: none;
  }
  .registration-stepper :deep(.q-stepper__dot) {
    margin-right: 0;
  }
  .registration-stepper :deep(.q-stepper__tab--active .q-stepper__dot) {
    margin-right: 8px;
  }
}
</style>
