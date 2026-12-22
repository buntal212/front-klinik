<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card class="form-pegawai-card unik-form-dialog unik-form-dialog--wide">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6 text-weight-bold text-navy">
            {{ activePegawaiId ? 'Ubah Data Pegawai' : 'Tambah Pegawai Baru' }}
          </div>
          <div class="text-caption text-unik-text-muted">
            {{
              form.kode_pegawai
                ? `Kode Pegawai: ${form.kode_pegawai}`
                : 'Kode pegawai dibuat otomatis oleh sistem saat disimpan.'
            }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-tabs
        v-model="activeTab"
        dense
        align="left"
        active-color="primary"
        indicator-color="primary"
        class="bg-unik-surface-alt text-unik-text-soft q-px-md"
      >
        <q-tab name="identitas" icon="person" label="1. Identitas" no-caps />
        <q-tab name="kontak" icon="contact_mail" label="2. Kontak & Alamat" no-caps />
        <q-tab name="kepegawaian" icon="badge" label="3. Kepegawaian" no-caps />
        <q-tab name="dokumen" icon="folder_shared" label="4. Dokumen" no-caps />
      </q-tabs>

      <q-separator />

      <div v-if="loadingDetail" class="row justify-center q-pa-xl">
        <q-spinner color="primary" size="36px" />
      </div>

      <q-form v-else @submit.prevent="submitForm(false)">
        <q-card-section v-if="formError" class="unik-form-banner">
          <q-banner class="unik-alert-error" rounded dense>
            {{ formError }}
          </q-banner>
        </q-card-section>

        <q-tab-panels v-model="activeTab" animated keep-alive class="form-pegawai-panels">
          <q-tab-panel name="identitas" class="unik-form-body">
            <div class="row items-center q-col-gutter-md">
              <div class="col-auto">
                <q-avatar
                  size="78px"
                  color="unik-action-soft"
                  text-color="primary"
                  class="avatar-preview"
                >
                  <img v-if="previewPhotoUrl" :src="previewPhotoUrl" alt="Foto Pegawai" />
                  <q-icon v-else name="person" size="38px" />
                </q-avatar>
              </div>
              <div class="col">
                <q-file
                  v-model="fotoFile"
                  outlined
                  dense
                  clearable
                  accept=".jpg,.jpeg,.png,.webp"
                  max-file-size="2097152"
                  label="Foto Pegawai (JPG/PNG/WEBP, maks 2 MB)"
                  :error="Boolean(fieldErrors.foto)"
                  :error-message="fieldErrors.foto?.[0]"
                  @update:model-value="onSelectPhoto"
                  @rejected="onPhotoRejected"
                >
                  <template #prepend><q-icon name="photo_camera" /></template>
                </q-file>
                <q-btn
                  v-if="hasExistingPhoto || fotoFile"
                  flat
                  dense
                  no-caps
                  size="sm"
                  color="negative"
                  icon="delete"
                  label="Hapus foto"
                  class="q-mt-xs"
                  @click="clearPhoto"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-3">
                <q-input
                  v-model.trim="form.gelar_depan"
                  outlined
                  dense
                  label="Gelar Depan"
                  placeholder="dr. / Ns."
                  :error="Boolean(fieldErrors.gelar_depan)"
                  :error-message="fieldErrors.gelar_depan?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.trim="form.nama"
                  outlined
                  dense
                  label="Nama Lengkap *"
                  :error="Boolean(fieldErrors.nama)"
                  :error-message="fieldErrors.nama?.[0]"
                />
              </div>
              <div class="col-12 col-sm-3">
                <q-input
                  v-model.trim="form.gelar_belakang"
                  outlined
                  dense
                  label="Gelar Belakang"
                  placeholder="Sp.PD / S.Kep"
                  :error="Boolean(fieldErrors.gelar_belakang)"
                  :error-message="fieldErrors.gelar_belakang?.[0]"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.trim="form.nip"
                  outlined
                  dense
                  label="NIP"
                  :error="Boolean(fieldErrors.nip)"
                  :error-message="fieldErrors.nip?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.trim="form.nik"
                  outlined
                  dense
                  label="NIK"
                  maxlength="20"
                  :error="Boolean(fieldErrors.nik)"
                  :error-message="fieldErrors.nik?.[0]"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-4">
                <q-select
                  v-model="form.jenis_kelamin"
                  outlined
                  dense
                  clearable
                  emit-value
                  map-options
                  :options="genderOptions"
                  label="Jenis Kelamin"
                  :error="Boolean(fieldErrors.jenis_kelamin)"
                  :error-message="fieldErrors.jenis_kelamin?.[0]"
                />
              </div>
              <div class="col-12 col-sm-4">
                <q-input
                  v-model.trim="form.tempat_lahir"
                  outlined
                  dense
                  label="Tempat Lahir"
                  :error="Boolean(fieldErrors.tempat_lahir)"
                  :error-message="fieldErrors.tempat_lahir?.[0]"
                />
              </div>
              <div class="col-12 col-sm-4">
                <DateInput
                  v-model="form.tanggal_lahir"
                  dense
                  clearable
                  label="Tanggal Lahir"
                  :error="Boolean(fieldErrors.tanggal_lahir)"
                  :error-message="fieldErrors.tanggal_lahir?.[0]"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="form.agama"
                  outlined
                  dense
                  clearable
                  :options="agamaOptions"
                  label="Agama"
                  :error="Boolean(fieldErrors.agama)"
                  :error-message="fieldErrors.agama?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="form.status_pernikahan"
                  outlined
                  dense
                  clearable
                  :options="nikahOptions"
                  label="Status Pernikahan"
                  :error="Boolean(fieldErrors.status_pernikahan)"
                  :error-message="fieldErrors.status_pernikahan?.[0]"
                />
              </div>
            </div>
          </q-tab-panel>

          <q-tab-panel name="kontak" class="unik-form-body">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.trim="form.no_hp"
                  outlined
                  dense
                  label="Nomor HP / WhatsApp"
                  :error="Boolean(fieldErrors.no_hp)"
                  :error-message="fieldErrors.no_hp?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.trim="form.email"
                  outlined
                  dense
                  type="email"
                  label="Email"
                  :error="Boolean(fieldErrors.email)"
                  :error-message="fieldErrors.email?.[0]"
                />
              </div>
            </div>

            <q-input
              v-model.trim="form.alamat"
              outlined
              dense
              type="textarea"
              rows="2"
              label="Alamat Lengkap"
              :error="Boolean(fieldErrors.alamat)"
              :error-message="fieldErrors.alamat?.[0]"
            />

            <div class="row q-col-gutter-md">
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.trim="form.rt"
                  outlined
                  dense
                  label="RT"
                  maxlength="5"
                  :error="Boolean(fieldErrors.rt)"
                  :error-message="fieldErrors.rt?.[0]"
                />
              </div>
              <div class="col-6 col-sm-3">
                <q-input
                  v-model.trim="form.rw"
                  outlined
                  dense
                  label="RW"
                  maxlength="5"
                  :error="Boolean(fieldErrors.rw)"
                  :error-message="fieldErrors.rw?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.trim="form.kode_pos"
                  outlined
                  dense
                  label="Kode Pos"
                  maxlength="10"
                  :error="Boolean(fieldErrors.kode_pos)"
                  :error-message="fieldErrors.kode_pos?.[0]"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <RegionSearchSelect
                  v-model="regionCodes.provinsi"
                  dense
                  level="provinsi"
                  label="Provinsi"
                  :selected-option="selectedRegions.province"
                  @select-item="onSelectProvinsi"
                />
              </div>
              <div class="col-12 col-sm-6">
                <RegionSearchSelect
                  v-model="regionCodes.kabupaten"
                  dense
                  level="kabupaten"
                  label="Kabupaten / Kota"
                  :parent-params="
                    regionCodes.provinsi ? { provinsi_kode: regionCodes.provinsi } : {}
                  "
                  :selected-option="selectedRegions.city"
                  @select-item="onSelectKabupaten"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <RegionSearchSelect
                  v-model="regionCodes.kecamatan"
                  dense
                  level="kecamatan"
                  label="Kecamatan"
                  :parent-params="
                    regionCodes.kabupaten
                      ? { kabupaten_kode: regionCodes.kabupaten }
                      : regionCodes.provinsi
                        ? { provinsi_kode: regionCodes.provinsi }
                        : {}
                  "
                  :selected-option="selectedRegions.district"
                  @select-item="onSelectKecamatan"
                />
              </div>
              <div class="col-12 col-sm-6">
                <RegionSearchSelect
                  v-model="regionCodes.kelurahan"
                  dense
                  level="kelurahan"
                  label="Kelurahan / Desa"
                  :parent-params="
                    regionCodes.kecamatan
                      ? { kecamatan_kode: regionCodes.kecamatan }
                      : regionCodes.kabupaten
                        ? { kabupaten_kode: regionCodes.kabupaten }
                        : regionCodes.provinsi
                          ? { provinsi_kode: regionCodes.provinsi }
                          : {}
                  "
                  :selected-option="selectedRegions.village"
                  @select-item="onSelectKelurahan"
                />
              </div>
            </div>
          </q-tab-panel>

          <q-tab-panel name="kepegawaian" class="unik-form-body">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="form.status_kepegawaian_id"
                  outlined
                  dense
                  clearable
                  emit-value
                  map-options
                  option-value="id"
                  option-label="nama"
                  :options="statusOptions"
                  label="Status Kepegawaian"
                  :error="Boolean(fieldErrors.status_kepegawaian_id)"
                  :error-message="fieldErrors.status_kepegawaian_id?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-select
                  v-model="form.pendidikan_id"
                  outlined
                  dense
                  clearable
                  emit-value
                  map-options
                  option-value="id"
                  option-label="nama"
                  :options="pendidikanOptions"
                  label="Pendidikan Terakhir"
                  :error="Boolean(fieldErrors.pendidikan_id)"
                  :error-message="fieldErrors.pendidikan_id?.[0]"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <DateInput
                  v-model="form.tanggal_masuk"
                  dense
                  clearable
                  label="Tanggal Masuk"
                  :error="Boolean(fieldErrors.tanggal_masuk)"
                  :error-message="fieldErrors.tanggal_masuk?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <DateInput
                  v-model="form.tanggal_keluar"
                  dense
                  clearable
                  label="Tanggal Keluar"
                  :error="Boolean(fieldErrors.tanggal_keluar)"
                  :error-message="fieldErrors.tanggal_keluar?.[0]"
                />
              </div>
            </div>

            <q-select
              v-model="form.profesi_ids"
              outlined
              dense
              multiple
              use-chips
              emit-value
              map-options
              option-value="id"
              option-label="nama"
              :options="profesiOptions"
              label="Profesi (dapat memilih lebih dari satu)"
              :error="Boolean(fieldErrors.profesi_ids)"
              :error-message="fieldErrors.profesi_ids?.[0]"
            />

            <q-select
              v-model="form.jabatan_ids"
              outlined
              dense
              multiple
              use-chips
              emit-value
              map-options
              option-value="id"
              option-label="nama"
              :options="jabatanOptions"
              label="Jabatan (dapat memilih lebih dari satu)"
              :error="Boolean(fieldErrors.jabatan_ids)"
              :error-message="fieldErrors.jabatan_ids?.[0]"
            />

            <q-select
              v-model="form.unit_kerja_ids"
              outlined
              dense
              multiple
              use-chips
              emit-value
              map-options
              option-value="id"
              option-label="nama"
              :options="unitKerjaOptions"
              label="Unit Kerja (dapat memilih lebih dari satu)"
              :error="Boolean(fieldErrors.unit_kerja_ids)"
              :error-message="fieldErrors.unit_kerja_ids?.[0]"
            />

            <q-toggle v-model="form.is_active" label="Status Pegawai Aktif" color="primary" />
          </q-tab-panel>

          <q-tab-panel name="dokumen">
            <DokumenPegawai
              v-if="activePegawaiId"
              :pegawai-id="activePegawaiId"
              @changed="$emit('dokumen-changed')"
            />
            <div v-else class="dokumen-pending-box">
              <q-icon name="info_outline" size="38px" color="primary" />
              <div class="text-subtitle2 text-weight-bold text-navy q-mt-sm">
                Simpan data pegawai terlebih dahulu
              </div>
              <div class="text-caption text-unik-text-muted q-mb-md">
                Setelah data identitas/kepegawaian tersimpan dan memperoleh Kode Pegawai, Anda dapat
                langsung menambahkan STR, SIP, dan dokumen lainnya di tab ini.
              </div>
              <q-btn
                color="primary"
                unelevated
                no-caps
                icon="save"
                label="Simpan & Lanjut Kelola Dokumen"
                :loading="pegawaiStore.isSaving"
                @click="submitForm(true)"
              />
            </div>
          </q-tab-panel>
        </q-tab-panels>

        <q-separator />

        <q-card-actions align="between" class="q-pa-md">
          <div class="text-caption text-unik-text-muted">Kolom bertanda (*) wajib diisi.</div>
          <div class="row q-gutter-sm">
            <q-btn flat no-caps label="Tutup" v-close-popup />
            <q-btn
              v-if="activeTab !== 'dokumen' || !activePegawaiId"
              type="submit"
              color="primary"
              unelevated
              no-caps
              :label="activePegawaiId ? 'Simpan Perubahan' : 'Simpan Pegawai'"
              :loading="pegawaiStore.isSaving"
            />
          </div>
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { errorMessage, notifyError, notifySuccess } from '@/utils/notify'
import { usePegawaiStore } from '@/stores/master/pegawai'
import { useRegistrasiKunjunganStore } from '@/stores/pendaftaran/registrasiKunjungan'

const DateInput = defineAsyncComponent(() => import('@/components/DateInput.vue'))
const RegionSearchSelect = defineAsyncComponent(() => import('@/components/RegionSearchSelect.vue'))
const DokumenPegawai = defineAsyncComponent(() => import('./DokumenPegawai.vue'))

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  pegawaiId: { type: Number, default: null },
  filters: { type: Object, default: () => ({}) },
  profesiOptions: { type: Array, default: () => [] },
  jabatanOptions: { type: Array, default: () => [] },
  unitKerjaOptions: { type: Array, default: () => [] },
  statusOptions: { type: Array, default: () => [] },
  pendidikanOptions: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:modelValue', 'saved', 'dokumen-changed'])

const pegawaiStore = usePegawaiStore()
const regionStore = useRegistrasiKunjunganStore()
const regionCodes = reactive({
  provinsi: null,
  kabupaten: null,
  kecamatan: null,
  kelurahan: null,
})
const selectedRegions = reactive({
  province: null,
  city: null,
  district: null,
  village: null,
})

const activeTab = ref('identitas')
const activePegawaiId = ref(null)
const loadingDetail = ref(false)
const formError = ref('')
const fieldErrors = ref({})

const fotoFile = ref(null)
const localPreviewUrl = ref(null)
const hasExistingPhoto = ref(false)
const removeFoto = ref(false)

const genderOptions = [
  { label: 'Laki-laki', value: 'L' },
  { label: 'Perempuan', value: 'P' },
]

const agamaOptions = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya']
const nikahOptions = ['Belum Menikah', 'Menikah', 'Cerai Hidup', 'Cerai Mati']

const initialFormState = () => ({
  kode_pegawai: '',
  nip: '',
  nik: '',
  nama: '',
  gelar_depan: '',
  gelar_belakang: '',
  jenis_kelamin: null,
  tempat_lahir: '',
  tanggal_lahir: '',
  agama: null,
  status_pernikahan: null,
  no_hp: '',
  email: '',
  alamat: '',
  rt: '',
  rw: '',
  kelurahan: '',
  kecamatan: '',
  kabupaten: '',
  provinsi: '',
  kode_pos: '',
  status_kepegawaian_id: null,
  pendidikan_id: null,
  tanggal_masuk: '',
  tanggal_keluar: '',
  is_active: true,
  profesi_ids: [],
  jabatan_ids: [],
  unit_kerja_ids: [],
})

const form = reactive(initialFormState())

const previewPhotoUrl = computed(() => {
  if (localPreviewUrl.value) return localPreviewUrl.value
  if (removeFoto.value || !hasExistingPhoto.value || !activePegawaiId.value) return null
  return pegawaiStore.photoUrls[activePegawaiId.value] ?? null
})

function revokeLocalPreview() {
  if (localPreviewUrl.value) {
    URL.revokeObjectURL(localPreviewUrl.value)
    localPreviewUrl.value = null
  }
}

function onSelectPhoto(file) {
  revokeLocalPreview()
  if (file instanceof File) {
    localPreviewUrl.value = URL.createObjectURL(file)
    removeFoto.value = false
  }
}

function clearPhoto() {
  fotoFile.value = null
  revokeLocalPreview()
  hasExistingPhoto.value = false
  removeFoto.value = true
}

function onPhotoRejected() {
  notifyError('Foto harus berupa JPG/PNG/WEBP dengan ukuran maksimal 2 MB.')
}

function populateForm(data) {
  Object.assign(form, initialFormState(), {
    kode_pegawai: data.kode_pegawai ?? '',
    nip: data.nip ?? '',
    nik: data.nik ?? '',
    nama: data.nama ?? '',
    gelar_depan: data.gelar_depan ?? '',
    gelar_belakang: data.gelar_belakang ?? '',
    jenis_kelamin: data.jenis_kelamin ?? null,
    tempat_lahir: data.tempat_lahir ?? '',
    tanggal_lahir: data.tanggal_lahir ?? '',
    agama: data.agama ?? null,
    status_pernikahan: data.status_pernikahan ?? null,
    no_hp: data.no_hp ?? '',
    email: data.email ?? '',
    alamat: data.alamat ?? '',
    rt: data.rt ?? '',
    rw: data.rw ?? '',
    kelurahan: data.kelurahan ?? '',
    kecamatan: data.kecamatan ?? '',
    kabupaten: data.kabupaten ?? '',
    provinsi: data.provinsi ?? '',
    kode_pos: data.kode_pos ?? '',
    status_kepegawaian_id: data.status_kepegawaian_id ?? data.status_kepegawaian?.id ?? null,
    pendidikan_id: data.pendidikan_id ?? data.pendidikan?.id ?? null,
    tanggal_masuk: data.tanggal_masuk ?? '',
    tanggal_keluar: data.tanggal_keluar ?? '',
    is_active: Boolean(data.is_active),
    profesi_ids: (data.profesi ?? []).map((item) => item.id),
    jabatan_ids: (data.jabatan ?? []).map((item) => item.id),
    unit_kerja_ids: (data.unit_kerja ?? []).map((item) => item.id),
  })
  hasExistingPhoto.value = Boolean(data.has_foto)
  removeFoto.value = false
  fotoFile.value = null
  revokeLocalPreview()
  syncRegionsFromForm()
}

function resetRegionSelection() {
  regionCodes.provinsi = null
  regionCodes.kabupaten = null
  regionCodes.kecamatan = null
  regionCodes.kelurahan = null
  selectedRegions.province = null
  selectedRegions.city = null
  selectedRegions.district = null
  selectedRegions.village = null
}

function onSelectProvinsi(item) {
  selectedRegions.province = item
  form.provinsi = item?.nama ?? ''
  regionCodes.kabupaten = null
  regionCodes.kecamatan = null
  regionCodes.kelurahan = null
  selectedRegions.city = null
  selectedRegions.district = null
  selectedRegions.village = null
  form.kabupaten = ''
  form.kecamatan = ''
  form.kelurahan = ''
}

function onSelectKabupaten(item) {
  selectedRegions.city = item
  form.kabupaten = item?.nama ?? ''
  if (item?.provinsi && !form.provinsi) {
    regionCodes.provinsi = item.provinsi.kode
    selectedRegions.province = item.provinsi
    form.provinsi = item.provinsi.nama
  }
  regionCodes.kecamatan = null
  regionCodes.kelurahan = null
  selectedRegions.district = null
  selectedRegions.village = null
  form.kecamatan = ''
  form.kelurahan = ''
}

function onSelectKecamatan(item) {
  selectedRegions.district = item
  form.kecamatan = item?.nama ?? ''
  if (item?.kabupaten) {
    if (!form.kabupaten) {
      regionCodes.kabupaten = item.kabupaten.kode
      selectedRegions.city = item.kabupaten
      form.kabupaten = item.kabupaten.nama
    }
    if (item.kabupaten.provinsi && !form.provinsi) {
      regionCodes.provinsi = item.kabupaten.provinsi.kode
      selectedRegions.province = item.kabupaten.provinsi
      form.provinsi = item.kabupaten.provinsi.nama
    }
  }
  regionCodes.kelurahan = null
  selectedRegions.village = null
  form.kelurahan = ''
}

function onSelectKelurahan(item) {
  selectedRegions.village = item
  form.kelurahan = item?.nama ?? ''
  if (item?.kecamatan) {
    if (!form.kecamatan) {
      regionCodes.kecamatan = item.kecamatan.kode
      selectedRegions.district = item.kecamatan
      form.kecamatan = item.kecamatan.nama
    }
    if (item.kecamatan.kabupaten && !form.kabupaten) {
      regionCodes.kabupaten = item.kecamatan.kabupaten.kode
      selectedRegions.city = item.kecamatan.kabupaten
      form.kabupaten = item.kecamatan.kabupaten.nama
    }
    if (item.kecamatan.kabupaten?.provinsi && !form.provinsi) {
      regionCodes.provinsi = item.kecamatan.kabupaten.provinsi.kode
      selectedRegions.province = item.kecamatan.kabupaten.provinsi
      form.provinsi = item.kecamatan.kabupaten.provinsi.nama
    }
  }
}

async function resolveRegionByName(level, name, parentParams = {}) {
  const cleanName = String(name ?? '').trim()
  if (!cleanName) return null
  try {
    const items = await regionStore.fetchRegion(level, { ...parentParams, search: cleanName })
    const exact = items.find((item) => item.nama.toLowerCase() === cleanName.toLowerCase())
    return exact ?? items[0] ?? { kode: cleanName, nama: cleanName }
  } catch {
    return { kode: cleanName, nama: cleanName }
  }
}

async function syncRegionsFromForm() {
  resetRegionSelection()
  const province = await resolveRegionByName('provinsi', form.provinsi)
  if (province) {
    selectedRegions.province = province
    regionCodes.provinsi = province.kode
  }

  const city = await resolveRegionByName(
    'kabupaten',
    form.kabupaten,
    province?.kode && province.kode !== form.provinsi ? { provinsi_kode: province.kode } : {},
  )
  if (city) {
    selectedRegions.city = city
    regionCodes.kabupaten = city.kode
  }

  const district = await resolveRegionByName(
    'kecamatan',
    form.kecamatan,
    city?.kode && city.kode !== form.kabupaten ? { kabupaten_kode: city.kode } : {},
  )
  if (district) {
    selectedRegions.district = district
    regionCodes.kecamatan = district.kode
  }

  const village = await resolveRegionByName(
    'kelurahan',
    form.kelurahan,
    district?.kode && district.kode !== form.kecamatan ? { kecamatan_kode: district.kode } : {},
  )
  if (village) {
    selectedRegions.village = village
    regionCodes.kelurahan = village.kode
  }
}

function switchToErrorTab(errors) {
  const keys = Object.keys(errors)
  if (keys.length === 0) return

  const kontakFields = [
    'no_hp',
    'email',
    'alamat',
    'rt',
    'rw',
    'kelurahan',
    'kecamatan',
    'kabupaten',
    'provinsi',
    'kode_pos',
  ]
  const kepegawaianFields = [
    'status_kepegawaian_id',
    'pendidikan_id',
    'tanggal_masuk',
    'tanggal_keluar',
    'is_active',
    'profesi_ids',
    'jabatan_ids',
    'unit_kerja_ids',
  ]

  const firstKey = keys[0]
  if (kontakFields.includes(firstKey)) {
    activeTab.value = 'kontak'
  } else if (kepegawaianFields.some((field) => firstKey.startsWith(field))) {
    activeTab.value = 'kepegawaian'
  } else {
    activeTab.value = 'identitas'
  }
}

async function submitForm(continueToDocuments = false) {
  formError.value = ''
  fieldErrors.value = {}

  const payload = {
    ...form,
    foto: fotoFile.value,
    remove_foto: removeFoto.value,
  }
  delete payload.kode_pegawai

  try {
    const saved = await pegawaiStore.save(payload, activePegawaiId.value, props.filters)
    activePegawaiId.value = saved.id
    populateForm(saved)

    if (saved.has_foto) {
      pegawaiStore.fetchPhotoUrl(saved.id, true)
    }

    notifySuccess('Data pegawai berhasil disimpan.')

    emit('saved', saved)

    const tabOrder = ['identitas', 'kontak', 'kepegawaian', 'dokumen']
    const nextIndex = tabOrder.indexOf(activeTab.value) + 1

    if (continueToDocuments) {
      activeTab.value = 'dokumen'
    } else if (nextIndex > 0 && nextIndex < tabOrder.length) {
      activeTab.value = tabOrder[nextIndex]
    } else {
      emit('update:modelValue', false)
    }
  } catch (err) {
    const responseData = err?.response?.data
    fieldErrors.value = responseData?.errors ?? {}
    formError.value = errorMessage(err, 'Gagal menyimpan data pegawai.')
    switchToErrorTab(fieldErrors.value)
  }
}

async function initModal() {
  activeTab.value = 'identitas'
  formError.value = ''
  fieldErrors.value = {}
  fotoFile.value = null
  removeFoto.value = false
  revokeLocalPreview()

  activePegawaiId.value = props.pegawaiId

  if (!props.pegawaiId) {
    Object.assign(form, initialFormState())
    resetRegionSelection()
    hasExistingPhoto.value = false
    return
  }

  loadingDetail.value = true
  try {
    const detail = await pegawaiStore.fetchDetail(props.pegawaiId)
    populateForm(detail)
    if (detail.has_foto) {
      pegawaiStore.fetchPhotoUrl(detail.id)
    }
  } catch (err) {
    formError.value = errorMessage(err, 'Gagal memuat data pegawai.')
  } finally {
    loadingDetail.value = false
  }
}

watch(
  () => [props.modelValue, props.pegawaiId],
  ([isOpen]) => {
    if (isOpen) {
      initModal()
    }
  },
)

onBeforeUnmount(() => revokeLocalPreview())
</script>

<style scoped lang="scss">
.form-pegawai-panels {
  max-height: 62vh;
  overflow-y: auto;
}

.text-navy {
  color: var(--unik-text);
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.dokumen-pending-box {
  display: grid;
  place-items: center;
  padding: 36px 20px;
  border: 1px dashed var(--unik-border-strong);
  border-radius: 12px;
  background: var(--unik-surface-alt);
  text-align: center;
}
</style>
