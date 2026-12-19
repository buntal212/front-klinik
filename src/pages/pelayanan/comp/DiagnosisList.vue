<template>
  <div class="diagnosis-list">
    <div class="row q-col-gutter-sm q-mb-md">
      <div class="col-12 col-sm-6">
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          size="sm"
          label="Tambah Diagnosis"
          @click="addDiagnosis"
        />
      </div>
    </div>

    <q-card v-if="diagnoses.length === 0" flat bordered class="diagnosis-empty">
      <q-card-section class="text-center q-py-md">
        <q-icon name="local_hospital" size="32px" color="unik-text-faint" />
        <div class="q-mt-sm text-unik-text-muted">Belum ada diagnosis. Klik "Tambah Diagnosis" untuk memulai.</div>
      </q-card-section>
    </q-card>

    <q-list v-else dense bordered separator class="diagnosis-items">
      <q-item v-for="(diag, index) in diagnoses" :key="diag.diagnosa_id + '_' + index">
        <q-item-section avatar>
          <q-btn
            flat
            round
            dense
            color="negative"
            icon="delete"
            @click="removeDiagnosis(index)"
            aria-label="Hapus diagnosis"
          />
        </q-item-section>
        <q-item-section>
          <q-select
            v-model="diag.diagnosa_id"
            :options="diagnosaOptions"
            option-value="id"
            option-label="nama_id"
            emit-value
            map-options
            label="Diagnosis *"
            outlined
            dense
            clearable
            :rules="[val => Boolean(val) || 'Diagnosis wajib dipilih']"
            @update:model-value="updateDiagnosis(index, 'diagnosa_id', $event)"
          />
          <q-select
            v-model="diag.jenis"
            :options="jenisOptions"
            emit-value
            map-options
            label="Jenis *"
            outlined
            dense
            :rules="[val => Boolean(val) || 'Jenis wajib dipilih']"
            @update:model-value="updateDiagnosis(index, 'jenis', $event)"
            style="margin-top: 8px;"
          />
          <q-input
            v-model="diag.catatan"
            label="Catatan (opsional)"
            outlined
            dense
            type="textarea"
            rows="2"
            style="margin-top: 8px;"
            @update:model-value="updateDiagnosis(index, 'catatan', $event)"
          />
        </q-item-section>
      </q-item>
    </q-list>
  </div>
</template>

<script setup>
const props = defineProps({
  diagnoses: { type: Array, default: () => [] },
  diagnosaOptions: { type: Array, default: () => [] },
})

const emit = defineEmits(['update'])

const jenisOptions = [
  { label: 'Primer', value: 'primer' },
  { label: 'Sekunder', value: 'sekunder' },
  { label: 'Komplikasi', value: 'komplikasi' },
  { label: 'Lainnya', value: 'lain' },
]

function addDiagnosis() {
  emit('update', [...props.diagnoses, { diagnosa_id: null, jenis: 'primer', catatan: '' }])
}

function removeDiagnosis(index) {
  const newDiagnoses = [...props.diagnoses]
  newDiagnoses.splice(index, 1)
  emit('update', newDiagnoses)
}

function updateDiagnosis(index, field, value) {
  const newDiagnoses = [...props.diagnoses]
  newDiagnoses[index] = { ...newDiagnoses[index], [field]: value }
  emit('update', newDiagnoses)
}
</script>

<style scoped lang="scss">
.diagnosis-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.diagnosis-empty {
  border-radius: 10px;
  border-color: var(--unik-border);
  background: var(--unik-surface);
}

.diagnosis-items .q-item {
  padding: 12px;
}

.diagnosis-items .q-item__section--avatar {
  min-width: 44px;
}
</style>