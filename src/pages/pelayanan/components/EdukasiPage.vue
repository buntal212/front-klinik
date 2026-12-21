<template>
  <q-page class="py-10">
    <q-container>
      <q-row justify="center" align="center" classes="q-gutter-md">
        <q-col cols="12" sm="8" md="6" class="q-pa-md">
          <q-card elevation="4" max-width="500px">
            <q-card-section>
              <q-icon icon="mdi-people_alt" color="primary" class="q-mr-md" />
              <span class="headline">Edukasi</span>
            </q-card-section>

            <q-card-content>
              <q-divider />

              <q-form>
                <q-item v-for="field in edukasiFields" :key="field.id" class="mb-3">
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
              <q-btn color="primary" @click="simpanEdukasi">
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
  topik_edukasi: '',
  pesan_edukasi: '',
  durasi: ''
})

// Fields definition for education form
const edukasiFields = computed(() => [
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
    label: 'Topik Edukasi',
    name: 'topik_edukasi',
    type: 'text',
    placeholder: 'Topik edukasi',
    rows: 1
  },
  {
    id: 8,
    label: 'Pesan Edukasi',
    name: 'pesan_edukasi',
    type: 'textarea',
    placeholder: 'Pesan edukasi yang akan disampaikan',
    rows: 3
  },
  {
    id: 9,
    label: 'Durasi (menit)',
    name: 'durasi',
    type: 'number',
    placeholder: 'Durasi sesi edukasi',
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

function simpanEdukasi() {
  // Kirim data ke store/endpoint
  const payload = {
    pasien_id: props.pasien?.id,
    data: form,
    tgl_input: new Date().toISOString()
  }

  console.log('Menyimpan edukasi:', payload)

  emit('simpan', payload)
  dialog.value = false
}
</script>

<style scoped>
</style>