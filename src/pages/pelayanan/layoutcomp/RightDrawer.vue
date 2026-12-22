<template>
  <div class="column full-height bg-unik-surface">
    <q-toolbar class="bg-unik-surface-alt text-unik-text">
      <q-icon name="badge" color="primary" size="22px" class="q-mr-sm" />
      <q-toolbar-title class="text-subtitle1 text-weight-bold">
        Detail & Identitas Pasien
      </q-toolbar-title>
      <q-btn
        flat
        round
        dense
        icon="close"
        aria-label="Tutup detail pasien"
        @click="emit('close')"
      />
    </q-toolbar>

    <q-separator />

    <q-scroll-area class="col">
      <q-list separator padding>
        <q-item v-for="row in infoRows" :key="row.label">
          <q-item-section>
            <q-item-label caption class="text-unik-text-muted">{{ row.label }}</q-item-label>
            <q-item-label class="text-body2 text-unik-text">{{ row.value }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-scroll-area>

    <q-separator />

    <div class="q-pa-sm text-right">
      <q-btn flat no-caps color="primary" label="Tutup" @click="emit('close')" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  visit: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close'])

const infoRows = computed(() => {
  const v = props.visit
  const gender =
    v?.patient_gender === 'L' || v?.patient_gender === 'male'
      ? 'Laki-laki'
      : v?.patient_gender === 'P' || v?.patient_gender === 'female'
        ? 'Perempuan'
        : v?.patient_gender || '-'
  const birth = [v?.birth_place, v?.birth_date].filter(Boolean).join(', ')
  const birthWithAge = [birth || null, v?.age_label ? `(${v.age_label})` : null]
    .filter(Boolean)
    .join(' ')

  return [
    { label: 'No. Rekam Medis', value: v?.medical_record_number || '-' },
    { label: 'NIK', value: v?.patient_nik_masked || '-' },
    { label: 'Nama Lengkap', value: v?.patient_full_name || v?.patient_name || '-' },
    { label: 'Tempat / Tanggal Lahir (Usia)', value: birthWithAge || '-' },
    { label: 'Jenis Kelamin', value: gender },
    { label: 'Alamat', value: v?.patient_address || '-' },
    { label: 'No. Telepon', value: v?.patient_phone || '-' },
    { label: 'IHS Number (SatuSehat)', value: v?.ihs_number || 'Belum terhubung' },
    { label: 'Penjamin', value: v?.payer?.nama_sistem_bayar || '-' },
    { label: 'Jenis Pembiayaan', value: v?.insurance_type || '-' },
    { label: 'No. Kunjungan', value: v?.visit_number || '-' },
    { label: 'Keluhan Utama', value: v?.chief_complaint || '-' },
  ]
})
</script>
