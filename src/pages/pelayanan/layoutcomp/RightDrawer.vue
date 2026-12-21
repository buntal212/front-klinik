<template>
  <q-card class="q-pa-md">
    <q-card-title>Detail Pasien</q-card-title>

    <q-divider />

    <q-card-section>
      <q-label>No RM</q-label>
      <q-input
        v-model="form.noreg"
        label="No RM"
        filled
        :readonly="isReadOnlyUser"
      />
    </q-card-section>

    <q-card-section>
      <q-label>Nama</q-label>
      <q-input
        v-model="form.nama"
        label="Nama Lengkap"
        filled
        :readonly="isReadOnlyUser"
      />
    </q-card-section>

    <q-card-section>
      <q-label>Tanggal Lahir</q-label>
      <q-input
        v-model="form.tanggal_lahir"
        label="Tgl Lahir"
        type="date"
        filled
        :readonly="isReadOnlyUser"
      />
    </q-card-section>

    <q-card-section>
      <q-label>Jenis Kelamin</q-label>
      <q-select
        v-model="form.jenis_kelamin"
        :options="['L', 'P']"
        filled
        :readonly="isReadOnlyUser"
        emit-value
      />
    </q-card-section>

    <q-card-section>
      <q-label>Alamat</q-label>
      <q-input
        v-model="form.alamat"
        label="Alamat"
        filled
        :rows="3"
        :readonly="isReadOnlyUser"
      />
    </q-card-section>

    <q-card-section>
      <q-label>No Telepon</q-label>
      <q-input
        v-model="form.telepon"
        label="No Telepon"
        filled
        type="tel"
        :readonly="isReadOnlyUser"
      />
    </q-card-section>

    <q-card-section>
      <q-label>Jaminan</q-label>
      <q-select
        v-model="form.jaminan"
        :options="['BPJS', 'SatuSehat', 'UMUM']"
        filled
        :readonly="isReadOnlyUser"
        emit-value
      />
    </q-card-section>

    <q-divider />

    <q-card-actions align="right">
      <q-btn flat color="primary" @click="drawerRight = false">
        Tutup
      </q-btn>
    </q-card-actions>
  </q-card>
</template>

<script setup>
import { reactive } from 'vue'

const props = defineProps({
  pasien: {
    type: Object,
    default: null
  },
  isReadOnlyUser: {
    type: Boolean,
    default: false
  }
})

// Create form state for editing - copy dari pasien
const form = reactive({
  noreg: props.pasien?.noreg,
  nama: props.pasien?.nama,
  tanggal_lahir: props.pasien?.tanggal_lahir,
  jenis_kelamin: props.pasien?.jenis_kelamin,
  alamat: props.pasien?.alamat,
  telepon: props.pasien?.telepon,
  jaminan: props.pasien?.jaminan
})
</script>

<style scoped>
</style>