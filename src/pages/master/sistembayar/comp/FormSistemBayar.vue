<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card class="form-sb-card unik-form-dialog">
      <q-card-section class="row items-center justify-between">
        <div>
          <div class="text-h6 text-weight-bold text-navy">
            {{ sistemBayarId ? 'Ubah Sistem Bayar' : 'Tambah Sistem Bayar Baru' }}
          </div>
          <div class="text-caption text-unik-text-muted">
            {{
              form.kode_sistem_bayar
                ? `Kode Sistem Bayar: ${form.kode_sistem_bayar}`
                : 'Kode sistem bayar dibuat otomatis oleh sistem saat disimpan.'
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
            :model-value="form.kode_sistem_bayar || 'Otomatis (SB001, SB002, ...)'"
            outlined
            dense
            readonly
            label="Kode Sistem Bayar"
            hint="Dibuat otomatis oleh backend dan tidak dapat diubah."
          />

          <q-input
            v-model.trim="form.nama_sistem_bayar"
            outlined
            dense
            label="Nama Sistem Bayar *"
            maxlength="100"
            :rules="[(val) => Boolean(val && val.trim()) || 'Nama sistem bayar wajib diisi.']"
            :error="Boolean(fieldErrors.nama_sistem_bayar)"
            :error-message="fieldErrors.nama_sistem_bayar?.[0]"
          />

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-select
                v-model="form.jenis"
                outlined
                dense
                :options="SISTEM_BAYAR_JENIS_OPTIONS"
                label="Jenis *"
                :rules="[(val) => Boolean(val) || 'Jenis sistem bayar wajib dipilih.']"
                :error="Boolean(fieldErrors.jenis)"
                :error-message="fieldErrors.jenis?.[0]"
              />
            </div>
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
            :loading="sistemBayarStore.isSaving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { errorMessage, notifySuccess } from '@/utils/notify'
import { SISTEM_BAYAR_JENIS_OPTIONS, useSistemBayarStore } from '@/stores/master/sistembayar'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  sistemBayarId: { type: Number, default: null },
  filters: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const sistemBayarStore = useSistemBayarStore()
const loadingDetail = ref(false)
const formError = ref('')
const fieldErrors = ref({})

const form = reactive({
  kode_sistem_bayar: '',
  nama_sistem_bayar: '',
  jenis: '',
  kode_bpjs: '',
  deskripsi: '',
  is_active: true,
})

function resetForm() {
  formError.value = ''
  fieldErrors.value = {}
  form.kode_sistem_bayar = ''
  form.nama_sistem_bayar = ''
  form.jenis = ''
  form.kode_bpjs = ''
  form.deskripsi = ''
  form.is_active = true
}

function applyDetail(item) {
  form.kode_sistem_bayar = item.kode_sistem_bayar || ''
  form.nama_sistem_bayar = item.nama_sistem_bayar || ''
  form.jenis = item.jenis || ''
  form.kode_bpjs = item.kode_bpjs || ''
  form.deskripsi = item.deskripsi || ''
  form.is_active = Boolean(item.is_active)
}

watch(
  () => [props.modelValue, props.sistemBayarId],
  async ([isOpen, id]) => {
    if (!isOpen) return

    resetForm()
    if (!id) return

    loadingDetail.value = true
    try {
      const detail = await sistemBayarStore.fetchDetail(id)
      applyDetail(detail)
    } catch (error) {
      formError.value = errorMessage(error, 'Detail sistem bayar gagal dimuat.')
    } finally {
      loadingDetail.value = false
    }
  },
)

async function submitForm() {
  formError.value = ''
  fieldErrors.value = {}

  try {
    const saved = await sistemBayarStore.save({ ...form }, props.sistemBayarId, props.filters)
    emit('saved', saved)
    emit('update:modelValue', false)
    notifySuccess(
      props.sistemBayarId
        ? 'Data sistem bayar berhasil diperbarui.'
        : 'Sistem bayar baru berhasil ditambahkan.',
    )
  } catch (error) {
    const responseData = error?.response?.data
    fieldErrors.value = responseData?.errors ?? {}
    formError.value = errorMessage(error, 'Gagal menyimpan data sistem bayar.')
  }
}
</script>

<style scoped lang="scss">
.text-navy {
  color: var(--unik-text);
}
</style>
