<template>
  <section class="step-content">
    <div class="section-title">
      <div>
        <h2>Identitas pasien</h2>
        <p v-if="patient">Periksa data identitas. Perubahan master akan dicatat di audit.</p>
        <p v-else>Nomor rekam medis akan dibuat otomatis saat disimpan.</p>
      </div>
      <q-badge v-if="patient" color="unik-action-soft" text-color="primary">PASIEN LAMA</q-badge>
      <q-badge v-else color="unik-positive-soft" text-color="positive">PASIEN BARU</q-badge>
    </div>
    <div class="form-grid">
      <q-input
        :model-value="form.nik"
        outlined
        label="NIK (16 digit) *"
        maxlength="16"
        inputmode="numeric"
        hide-bottom-space
        :hint="patient?.nik_masked ? `NIK tersimpan: ${patient.nik_masked}` : ''"
        :error="Boolean(nikError)"
        :error-message="nikError"
        @update:model-value="onNikInput"
        @blur="nikTouched = true"
      />
      <q-input
        v-model="form.ihs_number"
        outlined
        label="NIK Kesehatan / IHS (16 digit)"
        maxlength="16"
        inputmode="numeric"
        hide-bottom-space
        :hint="patient?.ihs_number ? `IHS tersimpan: ${patient.ihs_number}` : ''"
        :error="attemptedNext && !String(form.ihs_number ?? '').trim()"
        error-message="NIK Kesehatan wajib diisi (16 digit)."
        @update:model-value="set('ihs_number', $event)"
      />
      <q-input
        :model-value="form.name"
        outlined
        label="Nama lengkap *"
        hide-bottom-space
        :error="attemptedNext && !String(form.name ?? '').trim()"
        error-message="Nama lengkap wajib diisi."
        @update:model-value="set('name', $event)"
      />
      <q-select
        :model-value="form.gender"
        outlined
        emit-value
        map-options
        label="Jenis kelamin *"
        hide-bottom-space
        :options="genderOptions"
        :error="attemptedNext && !form.gender"
        error-message="Jenis kelamin wajib dipilih."
        @update:model-value="set('gender', $event)"
      />
      <q-input
        :model-value="form.birth_place"
        outlined
        label="Tempat lahir"
        @update:model-value="set('birth_place', $event)"
      />
      <DateInput
        :model-value="form.birth_date"
        label="Tanggal lahir *"
        :error="attemptedNext && !form.birth_date"
        error-message="Tanggal lahir wajib diisi."
        @update:model-value="set('birth_date', $event)"
      />
    </div>
    <div v-if="changed" class="change-note">
      <q-icon name="edit_note" /> Data identitas berbeda dari master pasien. Jika master diperbarui,
      perubahan dicatat dalam audit.
    </div>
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
        label="Lanjut ke demografi"
        icon-right="arrow_forward"
        @click="handleNext"
      />
    </div>
  </section>
</template>

<script setup>
import { computed, defineAsyncComponent, ref, reactive } from 'vue'
import { notifyError } from '@/utils/notify'

const DateInput = defineAsyncComponent(() => import('@/components/DateInput.vue'))

const props = defineProps({
  identity: { type: Object, required: true },
  patient: { type: Object, default: null },
  changed: Boolean,
  valid: Boolean,
})
const emit = defineEmits(['field-change', 'back', 'next'])
const nikTouched = ref(false)
const attemptedNext = ref(false)
const genderOptions = [
  { label: 'Laki-laki', value: 'male' },
  { label: 'Perempuan', value: 'female' },
  { label: 'Lainnya', value: 'other' },
  { label: 'Tidak diketahui', value: 'unknown' },
]

// Use reactive form state instead of mutating props directly
const form = reactive({
  ihs_number: props.identity?.ihs_number,
  nik: props.identity?.nik,
  name: props.identity?.name,
  gender: props.identity?.gender,
  birth_place: props.identity?.birth_place,
  birth_date: props.identity?.birth_date,
})

const nikError = computed(() => {
  if (!nikTouched.value && !attemptedNext.value) return ''
  const nik = String(form.nik ?? '').trim()
  if (!nik) return 'NIK wajib diisi.'
  if (!/^\d{16}$/.test(nik)) return `NIK harus 16 digit (saat ini ${nik.length} digit).`
  return ''
})

function set(field, value) {
  emit('field-change', field, value)
}

function onNikInput(value) {
  const digits = String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 16)
  set('nik', digits)
}

function handleNext() {
  if (props.valid) {
    emit('next')
    return
  }

  nikTouched.value = true
  attemptedNext.value = true
  notifyError(nikError.value || 'Lengkapi data identitas yang wajib diisi.')
}
</script>

<style scoped lang="scss">
.step-content {
  padding: 4px 0 0;
}
.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--unik-form-gap);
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
.change-note {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 11px 13px;
  border-radius: 9px;
  background: var(--unik-warning-soft);
  color: var(--unik-warning-strong);
  font-size: 0.85rem;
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
}
</style>
