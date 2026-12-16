<template>
  <section class="step-content">
    <div class="section-title">
      <div>
        <h2>Identifikasi pasien</h2>
        <p>Cari berdasarkan nomor RM, NIK, nama, atau tanggal lahir.</p>
      </div>
    </div>
    <div class="search-row">
      <q-input
        :model-value="query"
        outlined
        clearable
        label="Nomor RM, NIK, nama, atau tanggal lahir"
        @update:model-value="$emit('update:query', $event)"
        @keyup.enter="$emit('search')"
      >
        <template #prepend><q-icon name="search" /></template>
      </q-input>
      <q-btn
        color="primary"
        unelevated
        no-caps
        icon="search"
        label="Cari pasien"
        :loading="loading"
        @click="$emit('search')"
      />
      <q-btn
        outline
        color="primary"
        no-caps
        icon="person_add"
        label="Pasien baru"
        @click="$emit('new-patient')"
      />
    </div>
    <q-banner v-if="error" rounded class="unik-alert-error q-mt-md">
      {{ error }}
      <template #action><q-btn flat label="Coba lagi" @click="$emit('search')" /></template>
    </q-banner>
    <div v-if="searched && !error && patients.length === 0" class="empty-state">
      <q-icon name="person_search" size="30px" />
      <div>
        <strong>Pasien belum ditemukan</strong
        ><span>Periksa ejaan atau nomor identitas, atau daftarkan pasien baru.</span>
      </div>
    </div>
    <div v-if="patients.length" class="patient-results">
      <article v-for="patient in patients" :key="patient.id" class="patient-result">
        <q-avatar color="unik-action-soft" text-color="primary" icon="person" />
        <div class="patient-result__copy">
          <strong>{{ patient.name }}</strong>
          <span
            >RM {{ patient.medical_record_number }} <i>·</i>
            {{ patient.nik_masked || 'Identitas belum tercatat' }}</span
          >
          <span
            >{{ genderLabel(patient.gender) }} <i>·</i> {{ formatDate(patient.birth_date) }}
            <i>·</i> {{ patient.current_age }}</span
          >
        </div>
        <q-btn
          color="primary"
          outline
          no-caps
          label="Pilih pasien"
          :loading="selectingId === patient.id"
          @click="$emit('select', patient)"
        />
      </article>
    </div>
    <div class="step-actions">
      <q-space /><q-btn
        color="primary"
        unelevated
        no-caps
        label="Lanjut ke identitas"
        icon-right="arrow_forward"
        :disable="!canContinue"
        @click="$emit('continue')"
      />
    </div>
  </section>
</template>

<script setup>
defineProps({
  query: { type: String, default: '' },
  loading: Boolean,
  searched: Boolean,
  error: { type: String, default: '' },
  patients: { type: Array, default: () => [] },
  selectingId: { type: Number, default: null },
  canContinue: Boolean,
})
defineEmits(['update:query', 'search', 'new-patient', 'select', 'continue'])

function genderLabel(value) {
  return (
    { male: 'Laki-laki', female: 'Perempuan', other: 'Lainnya', unknown: 'Tidak diketahui' }[
      value
    ] ?? '—'
  )
}
function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}
</script>

<style scoped lang="scss">
.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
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
.search-row {
  display: grid;
  grid-template-columns: minmax(260px, 1fr) auto auto;
  align-items: center;
  gap: 10px;
}
.patient-results {
  display: grid;
  gap: 10px;
  margin-top: 18px;
}
.patient-result {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--unik-border);
  border-radius: 12px;
}
.patient-result__copy {
  display: grid;
  flex: 1;
  gap: 3px;
  min-width: 0;
  color: var(--unik-text-muted);
  font-size: 0.82rem;
}
.patient-result__copy strong {
  color: var(--unik-text);
  font-size: 0.96rem;
}
.patient-result__copy i {
  padding: 0 4px;
  color: var(--unik-text-faint);
  font-style: normal;
}
.empty-state {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 18px;
  padding: 20px;
  border: 1px dashed var(--unik-border-strong);
  border-radius: 12px;
  color: var(--unik-text-soft);
}
.empty-state div {
  display: grid;
  gap: 4px;
}
.empty-state span {
  color: var(--unik-text-muted);
  font-size: 0.86rem;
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
  .search-row {
    grid-template-columns: 1fr;
  }
  .patient-result {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .patient-result__copy {
    flex-basis: calc(100% - 58px);
  }
  .patient-result .q-btn {
    width: 100%;
  }
}
</style>
