<template>
  <q-card class="q-pa-lg q-py-md">
    <q-card-title>
      <q-icon icon="mdi-hospital" color="primary" /> Terima Pasien
    </q-card-title>

    <q-divider />

    <q-card-section>
      <q-form-row>
        <q-item>
          <q-item-section label>No RM</q-item-section>
          <q-item-section>{{ pasien?.noreg ?? '-' }}</q-item-section>
        </q-item>

        <q-item>
          <q-item-section label>Nama</q-item-section>
          <q-item-section>{{ pasien?.nama ?? '-' }}</q-item-section>
        </q-item>

        <q-item>
          <q-item-section label>Jenis Kelamin</q-item-section>
          <q-item-section>{{ pasien?.jenis_kelamin ?? '-' }}</q-item-section>
        </q-item>

        <q-item>
          <q-item-section label>Tanggal Lahir</q-item-section>
          <q-item-section>{{ pasien?.tanggal_lahir ?? '-' }}</q-item-section>
        </q-item>

        <q-item>
          <q-item-section label>Usia</q-item-section>
          <q-item-section>{{ pasien?.usia_tampil ?? '-' }}</q-item-section>
        </q-item>
      </q-form-row>
    </q-card-section>

    <q-card-section>
      <q-label>Jenis Kasus</q-label>
      <q-select
        v-model="form.kd_jeniskasus"
        :options="['JKN', 'UMUM', 'Mandiri']"
        filled
        emit-value
        label="Jenis Kasus"
      />
    </q-card-section>

    <q-card-section>
      <q-label>Dokter Penanggung Jawab</q-label>
      <q-select
        v-model="form.dokter"
        :options="['DR. ANDI', 'DR. SITI', 'DR. BAGUS']"
        filled
        label="Dokter"
      />
    </q-card-section>

    <q-card-section>
      <q-label>Jaminan</q-label>
      <q-select
        v-model="form.jaminan"
        :options="['BPJS', 'SatuSehat', 'UMUM']"
        filled
        label="Jaminan"
      />
    </q-card-section>

    <q-card-section>
      <q-label>Keluhan Utama</q-label>
      <q-input
        v-model="form.keluhan_utama"
        label="Keluhan Utama"
        filled
        type="textarea"
        :rows="3"
        autogrow
      />
    </q-card-section>

    <q-card-section>
      <q-label>NIK Kesehatan / IHS</q-label>
      <q-input
        v-model="form.ihs_number"
        outlined
        label="NIK Kesehatan / IHS (16 digit)"
        maxlength="16"
        inputmode="numeric"
        hide-bottom-space
        :hint="pasien?.ihs_number ? `IHS tersimpan: ${pasien.ihs_number}` : ''"
      />
    </q-card-section>

    <q-card-actions align="right">
      <q-btn color="primary" @click="simpanTerima">
        <q-icon icon="save" /> Simpan
      </q-btn>
      <q-btn flat @click="dialog = false">
        <q-icon icon="close" /> Batal
      </q-btn>
    </q-card-actions>
  </q-card>
</template>

<script setup>
import { ref, reactive } from 'vue'

const props = defineProps({
  pasien: {
    type: Object,
    default: null
  },
  store: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['simpan', 'batal'])

const dialog = ref(true)

// Form state - copy dari pasien untuk diedit
const form = reactive({
  noreg: props.pasien?.noreg,
  nama: props.pasien?.nama,
  jenis_kelamin: props.pasien?.jenis_kelamin,
  tanggal_lahir: props.pasien?.tanggal_lahir,
  usia_tampil: props.pasien?.usia_tampil,
  kd_jeniskasus: props.pasien?.kd_jeniskasus,
  dokter: props.pasien?.dokter,
  jaminan: props.pasien?.jaminan,
  keluhan_utama: props.pasien?.keluhan_utama || '',
  ihs_number: props.pasien?.ihs_number || ''
})

// Simpan data terima pasien
function simpanTerima() {
  // Kirim data ke parent store/action
  emit('simpan', {
    pasien: form,
    store: props.store
  })
  dialog.value = false
}
</script>

<style scoped>
</style>