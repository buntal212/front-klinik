<template>
  <div class="diagnosis-list">
    <div v-if="!readonly" class="row items-center justify-between q-mb-sm">
      <div class="text-subtitle2 text-weight-bold">Daftar Diagnosa (ICD-10)</div>
      <q-btn
        color="primary"
        unelevated
        no-caps
        dense
        icon="add"
        label="Tambah Diagnosis"
        class="q-px-sm"
        @click="addDiagnosis"
      />
    </div>
    <div v-else class="text-subtitle2 text-weight-bold q-mb-sm">Daftar Diagnosa (ICD-10)</div>

    <div
      v-if="diagnoses.length === 0"
      class="text-body2 text-unik-text-muted q-pa-md bg-unik-surface-alt rounded-borders text-center"
    >
      Belum ada diagnosis tercatat.
    </div>

    <div v-else class="column q-gutter-y-sm">
      <q-card v-for="(diag, index) in diagnoses" :key="index" flat bordered class="q-pa-sm">
        <div class="row q-col-gutter-sm items-start">
          <div class="col-12 col-md-6">
            <q-select
              behavior="menu"
              :model-value="diag.diagnosa_id"
              :options="diagnosaOptions"
              option-value="id"
              :option-label="formatDiagnosaLabel"
              emit-value
              map-options
              use-input
              input-debounce="300"
              label="Diagnosis ICD-10 *"
              outlined
              dense
              :clearable="!readonly"
              :readonly="readonly"
              :loading="loadingOptions"
              :rules="[(val) => Boolean(val) || 'Diagnosis wajib dipilih']"
              @filter="(val, update) => emit('search-diagnosa', val, update)"
              @update:model-value="updateDiagnosis(index, 'diagnosa_id', $event)"
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-unik-text-muted">
                    Diagnosa tidak ditemukan
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>
          <div class="col-6 col-sm-5 col-md-2">
            <q-select
              behavior="menu"
              :model-value="diag.jenis"
              :options="jenisOptions"
              emit-value
              map-options
              label="Jenis *"
              outlined
              dense
              :readonly="readonly"
              :rules="[(val) => Boolean(val) || 'Jenis wajib dipilih']"
              @update:model-value="updateDiagnosis(index, 'jenis', $event)"
            />
          </div>
          <div class="col-6 col-sm-5 col-md-3">
            <q-select
              behavior="menu"
              :model-value="diag.status_kasus || 'baru'"
              :options="statusKasusOptions"
              emit-value
              map-options
              label="Status Kasus (PCare)"
              outlined
              dense
              :readonly="readonly"
              @update:model-value="updateDiagnosis(index, 'status_kasus', $event)"
            />
          </div>
          <div v-if="!readonly" class="col-12 col-sm-2 col-md-1 text-right">
            <q-btn
              flat
              round
              dense
              color="negative"
              icon="delete"
              aria-label="Hapus diagnosis"
              @click="removeDiagnosis(index)"
            />
          </div>
          <div class="col-12">
            <q-input
              :model-value="diag.catatan"
              label="Catatan (opsional)"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
              @update:model-value="updateDiagnosis(index, 'catatan', $event)"
            />
          </div>
        </div>
      </q-card>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  diagnoses: { type: Array, default: () => [] },
  diagnosaOptions: { type: Array, default: () => [] },
  readonly: { type: Boolean, default: false },
  loadingOptions: { type: Boolean, default: false },
})

const emit = defineEmits(['update', 'search-diagnosa'])

const jenisOptions = [
  { label: 'Primer', value: 'primer' },
  { label: 'Sekunder', value: 'sekunder' },
]

const statusKasusOptions = [
  { label: 'Kasus Baru', value: 'baru' },
  { label: 'Kasus Lama', value: 'lama' },
]

function formatDiagnosaLabel(opt) {
  if (!opt) return ''
  return opt.kode ? `${opt.kode} - ${opt.nama_id}` : opt.nama_id || ''
}

function addDiagnosis() {
  emit('update', [
    ...props.diagnoses,
    { diagnosa_id: null, jenis: 'primer', status_kasus: 'baru', catatan: '' },
  ])
}

function removeDiagnosis(index) {
  const next = [...props.diagnoses]
  next.splice(index, 1)
  emit('update', next)
}

function updateDiagnosis(index, field, value) {
  const next = [...props.diagnoses]
  next[index] = { ...next[index], [field]: value }
  emit('update', next)
}
</script>
