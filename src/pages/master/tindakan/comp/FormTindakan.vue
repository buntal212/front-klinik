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
            {{ itemId ? 'Ubah Data Tindakan' : 'Tambah Tindakan Baru' }}
          </div>
          <div class="text-caption text-unik-text-muted">
            Lengkapi kode ICD-9-CM, nama Indonesia, nama English, dan kategori tindakan.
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
            v-model.trim="form.kode"
            outlined
            dense
            label="Kode ICD-9-CM *"
            maxlength="10"
            :rules="[(val) => Boolean(val && val.trim()) || 'Kode tindakan wajib diisi.']"
            :error="Boolean(fieldErrors.kode)"
            :error-message="fieldErrors.kode?.[0]"
          />

          <q-input
            v-model.trim="form.nama_id"
            outlined
            dense
            label="Nama Tindakan (Indonesia) *"
            maxlength="255"
            :rules="[
              (val) => Boolean(val && val.trim()) || 'Nama tindakan (Indonesia) wajib diisi.',
            ]"
            :error="Boolean(fieldErrors.nama_id)"
            :error-message="fieldErrors.nama_id?.[0]"
          />

          <q-input
            v-model.trim="form.nama_en"
            outlined
            dense
            label="Nama Tindakan (English) *"
            maxlength="255"
            :rules="[(val) => Boolean(val && val.trim()) || 'Nama tindakan (English) wajib diisi.']"
            :error="Boolean(fieldErrors.nama_en)"
            :error-message="fieldErrors.nama_en?.[0]"
          />

          <q-input
            v-model.trim="form.kategori"
            outlined
            dense
            label="Kategori *"
            maxlength="150"
            :rules="[(val) => Boolean(val && val.trim()) || 'Kategori tindakan wajib diisi.']"
            :error="Boolean(fieldErrors.kategori)"
            :error-message="fieldErrors.kategori?.[0]"
          />

          <q-toggle v-model="form.is_active" color="positive" label="Status Tindakan Aktif" />
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            type="submit"
            color="primary"
            unelevated
            no-caps
            :label="itemId ? 'Simpan Perubahan' : 'Simpan Tindakan'"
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
import { useTindakanStore } from '@/stores/master/tindakan'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  itemId: { type: Number, default: null },
  filters: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const store = useTindakanStore()

const loadingDetail = ref(false)
const formError = ref('')
const fieldErrors = ref({})

const form = reactive({
  kode: '',
  nama_id: '',
  nama_en: '',
  kategori: '',
  is_active: true,
})

function resetForm() {
  form.kode = ''
  form.nama_id = ''
  form.nama_en = ''
  form.kategori = ''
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
      form.kode = detail.kode || ''
      form.nama_id = detail.nama_id || ''
      form.nama_en = detail.nama_en || ''
      form.kategori = detail.kategori || ''
      form.is_active = Boolean(detail.is_active)
    } catch (error) {
      formError.value = errorMessage(error, 'Detail tindakan belum dapat dimuat.')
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
        ? `Tindakan "${saved.nama_id}" berhasil diperbarui.`
        : `Tindakan "${saved.nama_id}" berhasil ditambahkan.`,
    )
  } catch (error) {
    fieldErrors.value = error?.response?.data?.errors ?? {}
    formError.value = errorMessage(error, 'Data tindakan gagal disimpan.')
  }
}
</script>
