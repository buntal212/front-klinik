<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card class="form-poli-card unik-form-dialog">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6 text-weight-bold text-navy">
            {{ poliId ? 'Ubah Data Poli' : 'Tambah Poli Baru' }}
          </div>
          <div class="text-caption text-unik-text-muted">
            {{
              form.kode_poli
                ? `Kode Poli: ${form.kode_poli}`
                : 'Kode poli dibuat otomatis oleh sistem saat disimpan.'
            }}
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

          <q-input
            :model-value="form.kode_poli || 'Otomatis (POL001, POL002, ...)'"
            outlined
            dense
            readonly
            label="Kode Poli"
            hint="Dibuat otomatis oleh backend dan tidak dapat diubah."
          />

          <q-input
            v-model.trim="form.nama_poli"
            outlined
            dense
            label="Nama Poli *"
            maxlength="100"
            :rules="[(val) => Boolean(val && val.trim()) || 'Nama poli wajib diisi.']"
            :error="Boolean(fieldErrors.nama_poli)"
            :error-message="fieldErrors.nama_poli?.[0]"
          />

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.kode_bpjs"
                outlined
                dense
                label="Kode BPJS"
                maxlength="20"
                :error="Boolean(fieldErrors.kode_bpjs)"
                :error-message="fieldErrors.kode_bpjs?.[0]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model.trim="form.kode_satu_sehat"
                outlined
                dense
                label="Kode SATUSEHAT"
                maxlength="100"
                :error="Boolean(fieldErrors.kode_satu_sehat)"
                :error-message="fieldErrors.kode_satu_sehat?.[0]"
              />
            </div>
          </div>

          <q-input
            v-model.trim="form.deskripsi"
            outlined
            dense
            type="textarea"
            autogrow
            label="Deskripsi"
            :error="Boolean(fieldErrors.deskripsi)"
            :error-message="fieldErrors.deskripsi?.[0]"
          />

          <q-toggle v-model="form.is_active" label="Status Aktif" color="primary" />
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            type="submit"
            color="primary"
            unelevated
            no-caps
            label="Simpan"
            :loading="poliStore.isSaving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { errorMessage, notifySuccess } from '@/utils/notify'
import { usePoliStore } from '@/stores/master/poli'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  poliId: { type: Number, default: null },
  filters: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const poliStore = usePoliStore()
const loadingDetail = ref(false)
const formError = ref('')
const fieldErrors = ref({})

const form = reactive({
  kode_poli: '',
  nama_poli: '',
  kode_bpjs: '',
  kode_satu_sehat: '',
  deskripsi: '',
  is_active: true,
})

function resetForm() {
  formError.value = ''
  fieldErrors.value = {}
  form.kode_poli = ''
  form.nama_poli = ''
  form.kode_bpjs = ''
  form.kode_satu_sehat = ''
  form.deskripsi = ''
  form.is_active = true
}

function applyDetail(poli) {
  form.kode_poli = poli.kode_poli || ''
  form.nama_poli = poli.nama_poli || ''
  form.kode_bpjs = poli.kode_bpjs || ''
  form.kode_satu_sehat = poli.kode_satu_sehat || ''
  form.deskripsi = poli.deskripsi || ''
  form.is_active = Boolean(poli.is_active)
}

watch(
  () => [props.modelValue, props.poliId],
  async ([isOpen, poliId]) => {
    if (!isOpen) return

    resetForm()
    if (!poliId) return

    loadingDetail.value = true
    try {
      const detail = await poliStore.fetchDetail(poliId)
      applyDetail(detail)
    } catch (error) {
      formError.value = errorMessage(error, 'Detail poli gagal dimuat.')
    } finally {
      loadingDetail.value = false
    }
  },
)

async function submitForm() {
  formError.value = ''
  fieldErrors.value = {}

  try {
    const saved = await poliStore.save({ ...form }, props.poliId, props.filters)
    emit('saved', saved)
    emit('update:modelValue', false)
    notifySuccess(
      props.poliId ? 'Data poli berhasil diperbarui.' : 'Poli baru berhasil ditambahkan.',
    )
  } catch (error) {
    const responseData = error?.response?.data
    fieldErrors.value = responseData?.errors ?? {}
    formError.value = errorMessage(error, 'Gagal menyimpan data poli.')
  }
}
</script>

<style scoped lang="scss">
.text-navy {
  color: var(--unik-text);
}
</style>
