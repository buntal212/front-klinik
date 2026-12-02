<template>
  <div class="dokumen-pegawai">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-subtitle1 text-weight-bold text-navy">Dokumen Kepegawaian</div>
        <div class="text-caption text-grey-7">
          Kelola STR, SIP, sertifikat kompetensi, dan dokumen pendukung lainnya secara privat.
        </div>
      </div>
      <q-btn
        v-if="!readonly"
        color="primary"
        unelevated
        no-caps
        size="sm"
        icon="upload_file"
        label="Tambah Dokumen"
        @click="openForm()"
      />
    </div>

    <q-banner v-if="error" class="bg-red-1 text-negative q-mb-md" rounded dense>
      {{ error }}
      <template #action>
        <q-btn flat dense no-caps color="negative" label="Muat Ulang" @click="loadDokumen" />
      </template>
    </q-banner>

    <div v-if="isLoading" class="row justify-center q-pa-lg">
      <q-spinner color="primary" size="32px" />
    </div>

    <div v-else-if="items.length === 0" class="dokumen-empty">
      <q-icon name="folder_open" size="36px" color="grey-5" />
      <div class="text-subtitle2 text-grey-8 q-mt-xs">Belum ada dokumen tercatat</div>
      <div class="text-caption text-grey-6">
        Tambahkan STR, SIP, atau sertifikat kompetensi untuk memantau masa berlaku.
      </div>
    </div>

    <div v-else class="q-gutter-sm">
      <q-card v-for="doc in items" :key="doc.id" flat bordered class="dokumen-item">
        <q-card-section class="row items-start justify-between q-col-gutter-md">
          <div class="col-12 col-md-8">
            <div class="row items-center q-gutter-sm q-mb-xs">
              <q-badge color="blue-1" text-color="primary" class="text-weight-bold q-px-sm q-py-xs">
                {{ doc.jenis_dokumen }}
              </q-badge>
              <q-badge :color="statusMeta(doc.status).color" class="q-px-sm q-py-xs">
                {{ statusMeta(doc.status).label }}
              </q-badge>
            </div>

            <div class="text-subtitle2 text-weight-bold text-navy">
              {{ doc.nomor_dokumen || 'Tanpa Nomor Dokumen' }}
            </div>

            <div class="text-caption text-grey-7 q-mt-xs">
              <span v-if="doc.instansi_penerbit">Penerbit: {{ doc.instansi_penerbit }}</span>
              <span v-if="doc.instansi_penerbit && (doc.tanggal_terbit || doc.tanggal_berakhir)">
                •
              </span>
              <span v-if="doc.tanggal_terbit">Terbit: {{ formatDate(doc.tanggal_terbit) }}</span>
              <span v-if="doc.tanggal_terbit && doc.tanggal_berakhir"> • </span>
              <span v-if="doc.tanggal_berakhir">
                Berlaku s/d: {{ formatDate(doc.tanggal_berakhir) }}
              </span>
              <span v-else-if="!doc.tanggal_berakhir">Berlaku: Tanpa batas masa berlaku</span>
            </div>

            <div v-if="doc.keterangan" class="text-caption text-grey-8 q-mt-xs">
              {{ doc.keterangan }}
            </div>
          </div>

          <div class="col-12 col-md-4 row items-center justify-end q-gutter-xs">
            <q-btn
              v-if="doc.has_file"
              flat
              dense
              no-caps
              color="primary"
              icon="visibility"
              label="Lihat"
              :loading="downloadingId === doc.id"
              @click="openFile(doc, true)"
            />
            <q-btn
              v-if="doc.has_file"
              flat
              dense
              no-caps
              color="secondary"
              icon="download"
              label="Unduh"
              :loading="downloadingId === doc.id"
              @click="openFile(doc, false)"
            />
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              color="primary"
              icon="edit"
              aria-label="Ubah dokumen"
              @click="openForm(doc)"
            >
              <q-tooltip>Ubah dokumen</q-tooltip>
            </q-btn>
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              color="negative"
              icon="delete_outline"
              aria-label="Hapus dokumen"
              @click="askDelete(doc)"
            >
              <q-tooltip>Hapus dokumen</q-tooltip>
            </q-btn>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <q-dialog v-model="formDialog" persistent>
      <q-card style="width: 100%; max-width: 540px; border-radius: 14px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6 text-weight-bold">
            {{ form.id ? 'Ubah Dokumen' : 'Tambah Dokumen' }}
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-separator />

        <q-form @submit.prevent="save">
          <q-card-section class="q-gutter-md">
            <q-banner v-if="formError" class="bg-red-1 text-negative" rounded dense>
              {{ formError }}
            </q-banner>

            <q-select
              v-model="selectedPresetJenis"
              outlined
              dense
              :options="jenisPresets"
              label="Jenis Dokumen *"
              :error="Boolean(fieldErrors.jenis_dokumen)"
              :error-message="fieldErrors.jenis_dokumen?.[0]"
            />

            <q-input
              v-if="selectedPresetJenis === 'Dokumen Lainnya'"
              v-model.trim="customJenis"
              outlined
              dense
              label="Nama Jenis Dokumen Lainnya *"
              placeholder="Contoh: Surat Penugasan Klinis"
              :error="Boolean(fieldErrors.jenis_dokumen)"
              :error-message="fieldErrors.jenis_dokumen?.[0]"
            />

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.trim="form.nomor_dokumen"
                  outlined
                  dense
                  label="Nomor Dokumen"
                  :error="Boolean(fieldErrors.nomor_dokumen)"
                  :error-message="fieldErrors.nomor_dokumen?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.trim="form.instansi_penerbit"
                  outlined
                  dense
                  label="Instansi Penerbit"
                  :error="Boolean(fieldErrors.instansi_penerbit)"
                  :error-message="fieldErrors.instansi_penerbit?.[0]"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md items-center">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="form.tanggal_terbit"
                  outlined
                  dense
                  type="date"
                  label="Tanggal Terbit"
                  :error="Boolean(fieldErrors.tanggal_terbit)"
                  :error-message="fieldErrors.tanggal_terbit?.[0]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="form.tanggal_berakhir"
                  outlined
                  dense
                  type="date"
                  label="Tanggal Berakhir"
                  :disable="tanpaBatas"
                  :error="Boolean(fieldErrors.tanggal_berakhir)"
                  :error-message="fieldErrors.tanggal_berakhir?.[0]"
                />
              </div>
            </div>

            <q-checkbox
              v-model="tanpaBatas"
              label="Tanpa batas masa berlaku (berlaku seumur hidup)"
              @update:model-value="onToggleTanpaBatas"
            />

            <q-file
              v-model="form.file_dokumen"
              outlined
              dense
              clearable
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              max-file-size="5242880"
              label="File Dokumen (PDF/Gambar, maks 5 MB)"
              :hint="
                form.id
                  ? 'Kosongkan jika tidak ingin mengganti file yang sudah tersimpan.'
                  : 'Disimpan secara privat dan terlindungi autentikasi.'
              "
              :error="Boolean(fieldErrors.file_dokumen)"
              :error-message="fieldErrors.file_dokumen?.[0]"
              @rejected="onFileRejected"
            >
              <template #prepend><q-icon name="attach_file" /></template>
            </q-file>

            <q-input
              v-model.trim="form.keterangan"
              outlined
              dense
              type="textarea"
              rows="2"
              label="Keterangan"
            />
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-md">
            <q-btn flat no-caps label="Batal" v-close-popup />
            <q-btn
              type="submit"
              color="primary"
              unelevated
              no-caps
              label="Simpan Dokumen"
              :loading="isSaving"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="deleteDialog">
      <q-card style="width: 100%; max-width: 390px; border-radius: 14px">
        <q-card-section class="text-h6 text-weight-bold">Hapus Dokumen</q-card-section>
        <q-card-section class="text-body2 text-grey-8">
          Yakin ingin menghapus dokumen
          <strong>{{ deleteTarget?.jenis_dokumen }}</strong>
          ({{ deleteTarget?.nomor_dokumen || 'tanpa nomor' }})?
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            color="negative"
            unelevated
            no-caps
            label="Hapus"
            :loading="isDeleting"
            @click="confirmDelete"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { usePegawaiStore } from '@/stores/master/pegawai'

const props = defineProps({
  pegawaiId: { type: Number, required: true },
  initialDokumen: { type: Array, default: null },
  readonly: { type: Boolean, default: false },
})

const emit = defineEmits(['changed'])

const $q = useQuasar()
const pegawaiStore = usePegawaiStore()

const items = ref([])
const isLoading = ref(false)
const isSaving = ref(false)
const isDeleting = ref(false)
const downloadingId = ref(null)
const error = ref('')

const formDialog = ref(false)
const formError = ref('')
const fieldErrors = ref({})
const selectedPresetJenis = ref('STR')
const customJenis = ref('')
const tanpaBatas = ref(false)

const deleteDialog = ref(false)
const deleteTarget = ref(null)

const jenisPresets = ['STR', 'SIP', 'Sertifikat Kompetensi', 'Ijazah', 'KTP', 'Dokumen Lainnya']

const form = reactive({
  id: null,
  nomor_dokumen: '',
  tanggal_terbit: '',
  tanggal_berakhir: '',
  instansi_penerbit: '',
  keterangan: '',
  file_dokumen: null,
})

function statusMeta(status) {
  switch (status) {
    case 'aktif':
      return { color: 'positive', label: 'Aktif' }
    case 'mendekati_kedaluwarsa':
      return { color: 'warning', label: 'Mendekati Kedaluwarsa' }
    case 'kedaluwarsa':
      return { color: 'negative', label: 'Kedaluwarsa' }
    default:
      return { color: 'blue-grey-6', label: 'Tanpa Batas Masa Berlaku' }
  }
}

function formatDate(dateString) {
  if (!dateString) return '-'
  const parsed = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return dateString
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

async function loadDokumen() {
  if (!props.pegawaiId) return
  isLoading.value = true
  error.value = ''
  try {
    items.value = await pegawaiStore.fetchDokumen(props.pegawaiId)
  } catch (err) {
    error.value = err?.response?.data?.message ?? 'Gagal memuat daftar dokumen.'
  } finally {
    isLoading.value = false
  }
}

function openForm(doc = null) {
  formError.value = ''
  fieldErrors.value = {}
  if (doc) {
    const isPreset = jenisPresets.includes(doc.jenis_dokumen)
    selectedPresetJenis.value = isPreset ? doc.jenis_dokumen : 'Dokumen Lainnya'
    customJenis.value = isPreset ? '' : doc.jenis_dokumen
    tanpaBatas.value = !doc.tanggal_berakhir
    Object.assign(form, {
      id: doc.id,
      nomor_dokumen: doc.nomor_dokumen ?? '',
      tanggal_terbit: doc.tanggal_terbit ?? '',
      tanggal_berakhir: doc.tanggal_berakhir ?? '',
      instansi_penerbit: doc.instansi_penerbit ?? '',
      keterangan: doc.keterangan ?? '',
      file_dokumen: null,
    })
  } else {
    selectedPresetJenis.value = 'STR'
    customJenis.value = ''
    tanpaBatas.value = false
    Object.assign(form, {
      id: null,
      nomor_dokumen: '',
      tanggal_terbit: '',
      tanggal_berakhir: '',
      instansi_penerbit: '',
      keterangan: '',
      file_dokumen: null,
    })
  }
  formDialog.value = true
}

function onToggleTanpaBatas(checked) {
  if (checked) {
    form.tanggal_berakhir = ''
  }
}

function onFileRejected() {
  $q.notify({
    type: 'negative',
    message: 'File tidak valid. Gunakan PDF/JPG/PNG/WEBP maksimal 5 MB.',
    position: 'top',
  })
}

async function save() {
  formError.value = ''
  fieldErrors.value = {}

  const jenisDokumen =
    selectedPresetJenis.value === 'Dokumen Lainnya'
      ? customJenis.value || 'Dokumen Lainnya'
      : selectedPresetJenis.value

  isSaving.value = true
  try {
    await pegawaiStore.saveDokumen(
      props.pegawaiId,
      {
        jenis_dokumen: jenisDokumen,
        nomor_dokumen: form.nomor_dokumen,
        tanggal_terbit: form.tanggal_terbit,
        tanggal_berakhir: tanpaBatas.value ? '' : form.tanggal_berakhir,
        instansi_penerbit: form.instansi_penerbit,
        keterangan: form.keterangan,
        file_dokumen: form.file_dokumen,
      },
      form.id,
    )
    formDialog.value = false
    await loadDokumen()
    emit('changed')
    $q.notify({
      type: 'positive',
      message: 'Dokumen pegawai berhasil disimpan.',
      position: 'top',
    })
  } catch (err) {
    const responseData = err?.response?.data
    fieldErrors.value = responseData?.errors ?? {}
    formError.value = responseData?.message ?? 'Gagal menyimpan dokumen.'
  } finally {
    isSaving.value = false
  }
}

function askDelete(doc) {
  deleteTarget.value = doc
  deleteDialog.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  isDeleting.value = true
  try {
    await pegawaiStore.deleteDokumen(props.pegawaiId, deleteTarget.value.id)
    deleteDialog.value = false
    await loadDokumen()
    emit('changed')
    $q.notify({
      type: 'positive',
      message: 'Dokumen berhasil dihapus.',
      position: 'top',
    })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err?.response?.data?.message ?? 'Gagal menghapus dokumen.',
      position: 'top',
    })
  } finally {
    isDeleting.value = false
  }
}

async function openFile(doc, inline) {
  downloadingId.value = doc.id
  try {
    await pegawaiStore.openDokumenFile(props.pegawaiId, doc.id, {
      inline,
      filename: `${doc.jenis_dokumen}-${doc.nomor_dokumen || doc.id}`,
    })
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err?.response?.data?.message ?? 'File dokumen gagal diakses.',
      position: 'top',
    })
  } finally {
    downloadingId.value = null
  }
}

watch(
  () => props.pegawaiId,
  () => {
    loadDokumen()
  },
)

onMounted(() => {
  if (Array.isArray(props.initialDokumen)) {
    items.value = props.initialDokumen
  } else {
    loadDokumen()
  }
})
</script>

<style scoped lang="scss">
.text-navy {
  color: #102a43;
}

.dokumen-empty {
  display: grid;
  place-items: center;
  padding: 28px 16px;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  background: #f8fafc;
  text-align: center;
}

.dokumen-item {
  border-color: #dce6f0;
  border-radius: 12px;
}
</style>
