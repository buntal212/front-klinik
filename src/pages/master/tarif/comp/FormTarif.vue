<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card class="unik-form-dialog">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6 text-weight-bold text-navy">
            {{ itemId ? 'Ubah Data Tarif' : 'Tambah Tarif Baru' }}
          </div>
          <div class="text-caption text-unik-text-muted">
            Lengkapi kode tarif, nama, jenis, referensi tindakan (opsional), dan harga.
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <div v-if="loadingDetail" class="row justify-center q-pa-xl">
        <q-spinner color="primary" size="36px" />
      </div>

      <q-form v-else @submit.prevent="submitForm">
        <q-card-section class="unik-form-body">
          <q-banner v-if="formError" class="unik-alert-error" rounded dense>
            {{ formError }}
          </q-banner>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.kode_tarif"
                outlined
                dense
                label="Kode Tarif *"
                maxlength="20"
                :rules="[(val) => Boolean(val && val.trim()) || 'Kode tarif wajib diisi.']"
                :error="Boolean(fieldErrors.kode_tarif)"
                :error-message="fieldErrors.kode_tarif?.[0]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.jenis"
                outlined
                dense
                emit-value
                map-options
                :options="jenisOptions"
                label="Jenis Tarif *"
                :rules="[(val) => Boolean(val) || 'Jenis tarif wajib diisi.']"
                :error="Boolean(fieldErrors.jenis)"
                :error-message="fieldErrors.jenis?.[0]"
              />
            </div>
          </div>

          <q-input
            v-model.trim="form.nama_tarif"
            outlined
            dense
            label="Nama Tarif *"
            maxlength="150"
            :rules="[(val) => Boolean(val && val.trim()) || 'Nama tarif wajib diisi.']"
            :error="Boolean(fieldErrors.nama_tarif)"
            :error-message="fieldErrors.nama_tarif?.[0]"
          />

          <q-select
            v-model="form.tindakan_id"
            outlined
            dense
            clearable
            label="Referensi Tindakan (opsional)"
            :options="tindakanOptions"
            option-value="id"
            option-label="nama_id"
            emit-value
            map-options
            use-input
            hide-selected
            fill-input
            input-debounce="300"
            @filter="onFilterTindakan"
            :error="Boolean(fieldErrors.tindakan_id)"
            :error-message="fieldErrors.tindakan_id?.[0]"
            hint="Ketik minimal 2 huruf untuk mencari tindakan medis."
          />

          <q-input
            v-model="form.harga"
            outlined
            dense
            type="number"
            min="0"
            step="100"
            label="Harga (Rp) *"
            :rules="[
              (val) =>
                (val !== '' && val !== null && !isNaN(Number(val)) && Number(val) >= 0) ||
                'Harga wajib diisi dan tidak boleh negatif.',
            ]"
            :error="Boolean(fieldErrors.harga)"
            :error-message="fieldErrors.harga?.[0]"
          />

          <q-input
            v-model.trim="form.keterangan"
            outlined
            dense
            label="Keterangan"
            type="textarea"
            rows="3"
            :error="Boolean(fieldErrors.keterangan)"
            :error-message="fieldErrors.keterangan?.[0]"
          />

          <q-toggle v-model="form.is_active" color="positive" label="Status Tarif Aktif" />
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            type="submit"
            color="primary"
            unelevated
            no-caps
            :label="itemId ? 'Simpan Perubahan' : 'Simpan Tarif'"
            :loading="store.isSaving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { errorMessage } from '@/utils/notify'
import { useTarifStore } from '@/stores/master/tarif'
import { api } from '@/boot/axios'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  itemId: { type: Number, default: null },
  filters: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const store = useTarifStore()

const loadingDetail = ref(false)
const formError = ref('')
const fieldErrors = ref({})

const jenisOptions = [
  { label: 'Tindakan', value: 'Tindakan' },
  { label: 'Obat', value: 'Obat' },
  { label: 'Kamar', value: 'Kamar' },
  { label: 'Administrasi', value: 'Administrasi' },
  { label: 'Laboratorium', value: 'Laboratorium' },
  { label: 'Radiologi', value: 'Radiologi' },
  { label: 'Lainnya', value: 'Lainnya' },
]

const tindakanOptions = ref([])

const form = reactive({
  kode_tarif: '',
  nama_tarif: '',
  jenis: 'Tindakan',
  tindakan_id: null,
  harga: 0,
  keterangan: '',
  is_active: true,
})

function resetForm() {
  form.kode_tarif = ''
  form.nama_tarif = ''
  form.jenis = 'Tindakan'
  form.tindakan_id = null
  form.harga = 0
  form.keterangan = ''
  form.is_active = true
  formError.value = ''
  fieldErrors.value = {}
  tindakanOptions.value = []
}

async function onFilterTindakan(val, update) {
  if (!val || val.trim().length < 2) {
    update(() => {
      tindakanOptions.value = []
    })
    return
  }

  try {
    const { data } = await api.get('/master/tindakan', {
      params: { search: val.trim(), is_active: true, per_page: 20 },
    })
    update(() => {
      tindakanOptions.value = data.data ?? []
    })
  } catch {
    update(() => {
      tindakanOptions.value = []
    })
  }
}

watch(
  () => [props.modelValue, props.itemId],
  async ([isOpen, id]) => {
    if (!isOpen) return
    resetForm()

    if (!id) return

    loadingDetail.value = true
    try {
      const detail = await store.fetchDetail(id)
      form.kode_tarif = detail.kode_tarif || ''
      form.nama_tarif = detail.nama_tarif || ''
      form.jenis = detail.jenis || 'Tindakan'
      form.tindakan_id = detail.tindakan_id || null
      form.harga = detail.harga ?? 0
      form.keterangan = detail.keterangan || ''
      form.is_active = Boolean(detail.is_active)
    } catch (error) {
      formError.value = errorMessage(error, 'Detail tarif belum dapat dimuat.')
    } finally {
      loadingDetail.value = false
    }
  },
)

async function submitForm() {
  formError.value = ''
  fieldErrors.value = {}

  try {
    const saved = await store.save(form, props.itemId, props.filters)
    emit('update:modelValue', false)
    emit(
      'saved',
      props.itemId
        ? `Tarif "${saved.nama_tarif}" berhasil diperbarui.`
        : `Tarif "${saved.nama_tarif}" berhasil ditambahkan.`,
    )
  } catch (error) {
    fieldErrors.value = error?.response?.data?.errors ?? {}
    formError.value = errorMessage(error, 'Data tarif gagal disimpan.')
  }
}
</script>
