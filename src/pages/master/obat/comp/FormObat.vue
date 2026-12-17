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
            {{ itemId ? 'Ubah Data Obat' : 'Tambah Obat Baru' }}
          </div>
          <div class="text-caption text-unik-text-muted">
            Lengkapi kode KFA, nama obat, jenis, sediaan, dan harga satuan.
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
                v-model.trim="form.kode_kfa"
                outlined
                dense
                label="Kode KFA *"
                maxlength="30"
                :rules="[(val) => Boolean(val && val.trim()) || 'Kode KFA wajib diisi.']"
                :error="Boolean(fieldErrors.kode_kfa)"
                :error-message="fieldErrors.kode_kfa?.[0]"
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
                label="Jenis *"
                :rules="[(val) => Boolean(val) || 'Jenis obat wajib diisi.']"
                :error="Boolean(fieldErrors.jenis)"
                :error-message="fieldErrors.jenis?.[0]"
              />
            </div>
          </div>

          <q-input
            v-model.trim="form.nama_obat"
            outlined
            dense
            label="Nama Obat / Alkes *"
            maxlength="255"
            :rules="[(val) => Boolean(val && val.trim()) || 'Nama obat wajib diisi.']"
            :error="Boolean(fieldErrors.nama_obat)"
            :error-message="fieldErrors.nama_obat?.[0]"
          />

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model.trim="form.bentuk_sediaan"
                outlined
                dense
                label="Bentuk Sediaan"
                maxlength="100"
                :error="Boolean(fieldErrors.bentuk_sediaan)"
                :error-message="fieldErrors.bentuk_sediaan?.[0]"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.trim="form.kekuatan"
                outlined
                dense
                label="Kekuatan"
                maxlength="100"
                :error="Boolean(fieldErrors.kekuatan)"
                :error-message="fieldErrors.kekuatan?.[0]"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.trim="form.satuan"
                outlined
                dense
                label="Satuan"
                maxlength="50"
                :error="Boolean(fieldErrors.satuan)"
                :error-message="fieldErrors.satuan?.[0]"
              />
            </div>
          </div>

          <q-input
            v-model="form.harga"
            outlined
            dense
            type="number"
            min="0"
            step="100"
            label="Harga (Rp)"
            :error="Boolean(fieldErrors.harga)"
            :error-message="fieldErrors.harga?.[0]"
          />

          <q-toggle v-model="form.is_active" color="positive" label="Status Obat Aktif" />
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            type="submit"
            color="primary"
            unelevated
            no-caps
            :label="itemId ? 'Simpan Perubahan' : 'Simpan Obat'"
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
import { useObatStore } from '@/stores/master/obat'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  itemId: { type: Number, default: null },
  filters: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const store = useObatStore()

const loadingDetail = ref(false)
const formError = ref('')
const fieldErrors = ref({})

const jenisOptions = [
  { label: 'Farmasi', value: 'Farmasi' },
  { label: 'Alkes', value: 'Alkes' },
]

const form = reactive({
  kode_kfa: '',
  nama_obat: '',
  jenis: 'Farmasi',
  bentuk_sediaan: '',
  kekuatan: '',
  satuan: '',
  harga: '',
  is_active: true,
})

function resetForm() {
  form.kode_kfa = ''
  form.nama_obat = ''
  form.jenis = 'Farmasi'
  form.bentuk_sediaan = ''
  form.kekuatan = ''
  form.satuan = ''
  form.harga = ''
  form.is_active = true
  formError.value = ''
  fieldErrors.value = {}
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
      form.kode_kfa = detail.kode_kfa || ''
      form.nama_obat = detail.nama_obat || ''
      form.jenis = detail.jenis || 'Farmasi'
      form.bentuk_sediaan = detail.bentuk_sediaan || ''
      form.kekuatan = detail.kekuatan || ''
      form.satuan = detail.satuan || ''
      form.harga = detail.harga ?? ''
      form.is_active = Boolean(detail.is_active)
    } catch (error) {
      formError.value = errorMessage(error, 'Detail obat belum dapat dimuat.')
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
        ? `Obat "${saved.nama_obat}" berhasil diperbarui.`
        : `Obat "${saved.nama_obat}" berhasil ditambahkan.`,
    )
  } catch (error) {
    fieldErrors.value = error?.response?.data?.errors ?? {}
    formError.value = errorMessage(error, 'Data obat gagal disimpan.')
  }
}
</script>
