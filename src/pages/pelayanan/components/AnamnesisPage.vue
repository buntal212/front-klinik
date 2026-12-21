<template>
  <q-page class="q-pa-md">
    <div class="row justify-center">
      <div class="col-12 col-md-8">
        <q-card flat bordered>
          <q-card-section class="row items-center q-gutter-sm">
            <q-icon name="medical_information" color="primary" size="24px" />
            <div class="text-h6">Anamnesis Pasien</div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <q-form class="q-gutter-y-sm">
              <q-input
                v-for="field in anamnesisFields"
                :key="field.id"
                v-model="form[field.name]"
                :label="field.label"
                outlined
                :type="field.type"
                :placeholder="field.placeholder"
                :rows="field.rows"
                autogrow
              />
            </q-form>
          </q-card-section>

          <q-card-actions align="right" class="q-pa-md">
            <q-btn color="primary" icon="save" label="Simpan Anamnesis" @click="simpanAnamnesis" />
            <q-btn flat icon="close" label="Tutup" @click="dialog = false" />
          </q-card-actions>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'

const props = defineProps({
  pasien: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['simpan', 'batal'])

const dialog = ref(true)

// Form state
const form = reactive({
  nama_pasien: props.pasien?.patient_name || props.pasien?.patient?.name || props.pasien?.nama || '',
  no_rm: props.pasien?.patient?.medical_record_number || props.pasien?.norm || '',
  umur: props.pasien?.usia_tampil || props.pasien?.patient_age || '',
  jenis_kelamin: props.pasien?.patient?.gender || props.pasien?.jenis_kelamin || '',
  alamat: props.pasien?.patient_address || props.pasien?.alamat || '',
  keluhan_utama: props.pasien?.chief_complaint || props.pasien?.keluhan_utama || '',
  riwayat_penyakit: '',
  riwayat_alergi: '',
  riwayat_obat: '',
  riwayat_kehamilan: ''
})

// Fields definition for the form
const anamnesisFields = computed(() => [
  {
    id: 1,
    label: 'Nama Pasien',
    name: 'nama_pasien',
    type: 'text',
    placeholder: 'Masukkan nama pasien',
    rows: 1
  },
  {
    id: 2,
    label: 'No RM',
    name: 'no_rm',
    type: 'text',
    placeholder: 'No RM pasien',
    rows: 1
  },
  {
    id: 3,
    label: 'Umur',
    name: 'umur',
    type: 'number',
    placeholder: 'Umur pasien',
    rows: 1
  },
  {
    id: 4,
    label: 'Jenis Kelamin',
    name: 'jenis_kelamin',
    type: 'select',
    options: ['L', 'P'],
    placeholder: 'Pilih jenis kelamin',
    rows: 1
  },
  {
    id: 5,
    label: 'Alamat',
    name: 'alamat',
    type: 'textarea',
    placeholder: 'Alamat lengkap pasien',
    rows: 3
  },
  {
    id: 6,
    label: 'Keluhan Utama',
    name: 'keluhan_utama',
    type: 'textarea',
    placeholder: 'Keluhan utama pasien',
    rows: 3
  },
  {
    id: 7,
    label: 'Riwayat Penyakit',
    name: 'riwayat_penyakit',
    type: 'textarea',
    placeholder: 'Riwayat penyakit keluarga',
    rows: 3
  },
  {
    id: 8,
    label: 'Riwayat Alergi',
    name: 'riwayat_alergi',
    type: 'textarea',
    placeholder: 'Riwayat alergi',
    rows: 3
  },
  {
    id: 9,
    label: 'Riwayat Obat',
    name: 'riwayat_obat',
    type: 'textarea',
    placeholder: 'Obat yang sedang digunakan',
    rows: 3
  },
  {
    id: 10,
    label: 'Riwayat Kehamilan',
    name: 'riwayat_kehamilan',
    type: 'textarea',
    placeholder: 'Riwayat kehamilan',
    rows: 3
  }
])

// Watch pasien changes
watch(() => props.pasien, (newVal) => {
  if (newVal) {
    // Isi form dengan data pasien jika ada
    form.nama_pasien = newVal.nama || ''
    form.no_rm = newVal.noreg || ''
    form.jenis_kelamin = newVal.jenis_kelamin || ''
    form.umur = newVal.usia_tampil || ''
    form.alamat = newVal.alamat || ''
    form.keluhan_utama = newVal.keluhan_utama || ''
  }
}, { deep: true })

function simpanAnamnesis() {
  // Kirim data ke store/endpoint
  const payload = {
    pasien_id: props.pasien?.id,
    data: form,
    tgl_input: new Date().toISOString()
  }

  // TODO: Kirim ke API endpoint
  console.log('Menyimpan anamnesis:', payload)

  emit('simpan', payload)
  dialog.value = false
}
</script>

<style scoped>
</style>