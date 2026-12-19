<template>
  <section class="step-content">
    <div class="section-title">
      <div>
        <h2>Informasi kunjungan</h2>
        <p>Nomor kunjungan dibuat otomatis setelah data disimpan.</p>
      </div>
    </div>
    <div v-if="birthDate" class="age-strip">
      <q-icon name="event" />
      <span>Umur saat kunjungan, {{ formatDate(visit.visit_date) }}:</span>
      <strong>{{ ageText }}</strong>
    </div>
    <div class="form-grid">
      <DateInput
        :model-value="visit.visit_date"
        label="Tanggal kunjungan *"
        @update:model-value="set('visit_date', $event)"
      />
      <q-input
        :model-value="visit.registration_time"
        outlined
        type="time"
        label="Jam pendaftaran *"
        stack-label
        @update:model-value="set('registration_time', $event)"
      />
      <q-select
        :model-value="visit.poli_id"
        outlined
        emit-value
        map-options
        option-value="id"
        option-label="nama_poli"
        label="Poli tujuan *"
        :options="options.polis"
        @update:model-value="set('poli_id', $event)"
      />
      <q-select
        :model-value="visit.practitioner_id"
        outlined
        emit-value
        map-options
        option-value="id"
        option-label="name"
        label="Dokter *"
        :options="options.doctors"
        @update:model-value="set('practitioner_id', $event)"
      />
      <q-select
        :model-value="visit.visit_type"
        outlined
        emit-value
        map-options
        label="Jenis kunjungan *"
        :options="visitTypeOptions"
        @update:model-value="set('visit_type', $event)"
      />
      <q-select
        :model-value="visit.visit_method"
        outlined
        emit-value
        map-options
        label="Cara kunjungan *"
        :options="visitMethodOptions"
        @update:model-value="set('visit_method', $event)"
      />
      <q-select
        :model-value="visit.sistem_bayar_id"
        outlined
        emit-value
        map-options
        option-value="id"
        :option-label="(payer) => `${payer.nama_sistem_bayar} · ${payer.jenis}`"
        label="Jenis pembiayaan / penjamin *"
        :options="options.payers"
        @update:model-value="set('sistem_bayar_id', $event)"
      />
      <q-input
        :model-value="visit.insurance_number"
        outlined
        label="Nomor kartu penjamin"
        @update:model-value="set('insurance_number', $event)"
      />
      <q-input
        :model-value="visit.referral_number"
        outlined
        label="Nomor rujukan"
        @update:model-value="set('referral_number', $event)"
      />
      <q-input
        :model-value="visit.chief_complaint"
        outlined
        type="textarea"
        autogrow
        label="Keluhan awal (opsional)"
        class="span-2"
        @update:model-value="set('chief_complaint', $event)"
      />
    </div>
    <q-banner v-if="error" rounded class="unik-alert-error q-mt-md">{{ error }}</q-banner>
    <div class="step-actions">
      <q-btn
        flat
        no-caps
        label="Kembali"
        icon="arrow_back"
        @click="$emit('back')"
      /><q-space /><q-btn
        color="primary"
        unelevated
        no-caps
        label="Tinjau pendaftaran"
        icon-right="arrow_forward"
        :disable="!valid"
        @click="$emit('next')"
      />
    </div>
  </section>
</template>

<script setup>
import { computed, defineAsyncComponent } from 'vue'
import { ageLabel } from '@/utils/age'

const DateInput = defineAsyncComponent(() => import('@/components/DateInput.vue'))

const props = defineProps({
  visit: { type: Object, required: true },
  options: { type: Object, required: true },
  error: { type: String, default: '' },
  valid: Boolean,
  birthDate: { type: String, default: '' },
})
const emit = defineEmits(['field-change', 'back', 'next'])
const ageText = computed(() => ageLabel(props.birthDate, props.visit.visit_date))
function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}
const visitTypeOptions = [
  { label: 'Kunjungan baru', value: 'new' },
  { label: 'Kunjungan ulang', value: 'follow_up' },
  { label: 'Lainnya', value: 'other' },
]
const visitMethodOptions = [
  { label: 'Datang langsung', value: 'walk_in' },
  { label: 'Rujukan', value: 'referral' },
  { label: 'Gawat darurat', value: 'emergency' },
  { label: 'Lainnya', value: 'other' },
]
function set(field, value) {
  emit('field-change', field, value)
}
</script>

<style scoped lang="scss">
.step-content {
  padding: 4px 0 0;
}
.section-title {
  margin-bottom: 20px;
}
.section-title h2 {
  margin: 0 0 5px;
  color: var(--unik-text);
  font-size: 1.16rem;
  font-weight: 750;
}
.section-title p {
  margin: 0;
  color: var(--unik-text-muted);
  font-size: 0.92rem;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--unik-form-gap);
}
.span-2 {
  grid-column: span 2;
}
.age-strip {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 20px;
  padding: 13px 15px;
  border: 1px solid var(--unik-border-strong);
  border-radius: 10px;
  background: var(--unik-action-tint);
  color: var(--unik-text-soft);
  font-size: 0.9rem;
}
.age-strip strong {
  color: var(--unik-action);
}
.step-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid var(--unik-border-soft);
}
@media (max-width: 650px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  .span-2 {
    grid-column: auto;
  }
}
</style>
