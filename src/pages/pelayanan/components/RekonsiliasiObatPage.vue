<template>
  <q-page class="py-10">
    <q-container>
      <q-row justify="center" align="center" classes="q-gutter-md">
        <q-col cols="12" sm="8" md="6" class="q-pa-md">
          <q-card elevation="4" max-width="500px">
            <q-card-section>
              <q-icon icon="medication" color="primary" class="q-mr-md" />
              <span class="headline">Rekonsiliasi Obat</span>
            </q-card-section>

            <q-card-content>
              <q-divider />

              <q-form>
                <q-item v-for="field in rekonsiliasiFields" :key="field.id" class="mb-3">
                  <q-item-section type="header">{{ field.label }}</q-item-section>
                  <q-item-section>
                    <q-input
                      v-model="form[field.name]"
                      :label="field.label"
                      filled
                      :type="field.type"
                      :placeholder="field.placeholder"
                      :rows="field.rows"
                      autogrow
                    />
                  </q-item-section>
                </q-item>
              </q-form>
            </q-card-content>

            <q-card-actions align="right">
              <q-btn color="primary" @click="simpanRekonsiliasi">
                <q-icon icon="save" /> Simpan
              </q-btn>
              <q-btn flat @click="dialog = false">
                <q-icon icon="close" /> Tutup
              </q-btn>
            </q-card-actions>
          </q-card>
        </q-col>
      </q-row>
    </q-container>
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

const form = reactive({
  nama_pasien: props.pasien?.nama || '',
  no_rm: props.pasien?.noreg || '',
  umur: props.pasien?.usia_tampil || '',
  jenis_kelamin: props.pasien?.jenis_kelamin || '',
  alamat: props.pasien?.alamat || '',
  keluhan_utama: props.pasien?.keluhan_utama || '',
  obat_lama: '',
  obat_baru: '',
  dosis: '',
  frekuensi: ''
})

// Fields definition for obat rekonsiliasi form
const rekonsiliasiFields = computed(() => [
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
    label: 'Obat Lama',
    name: 'obat_lama',
    type: 'textarea',
    placeholder: 'Daftar obat yang dikonsumsi sebelumnya',
    rows: 3
  },
  {
    id: 8,
    label: 'Obat Baru',
    name: 'obat_baru',
    type: 'textarea',
    placeholder: 'Daftar obat baru yang direkomendasikan',
    rows: 3
  },
  {
    id: 9,
    label: 'Dosis',
    name: 'dosis',
    type: 'text',
    placeholder: 'Contoh: 1x1 setelah makan',
    rows: 1
  },
  {
    id: 10,
    label: 'Frekuensi',
    name: 'frekuensi',
    type: 'text',
    placeholder: 'Contoh: Sehari sekali',
    rows: 1
  }
])

// Watch pasien changes
watch(() => props.pasien, (newVal) => {
  if (newVal) {
    form.nama_pasien = newVal.nama || ''
    form.no_rm = newVal.noreg || ''
    form.jenis_kelamin = newVal.jenis_kelamin || ''
    form.umur = newVal.usia_tampil || ''
    form.alamat = newVal.alamat || ''
    form.keluhan_utama = newVal.keluhan_utama || ''
  }
}, { deep: true })

function simpanRekonsiliasi() {
  // Kirim data ke store/endpoint
  const payload = {
    pasien_id: props.pasien?.id,
    data: form,
    tgl_input: new Date().toISOString()
  }

  console.log('Menyimpan rekonsiliasi obat:', payload)

  emit('simpan', payload)
  dialog.value = false
}
</script>

<style scoped>
</style>