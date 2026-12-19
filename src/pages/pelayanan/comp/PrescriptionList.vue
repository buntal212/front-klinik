<template>
  <div class="prescription-list">
    <div class="row q-col-gutter-sm q-mb-md">
      <div class="col-12 col-sm-6">
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          size="sm"
          label="Tambah Resep"
          @click="addPrescription"
        />
      </div>
    </div>

    <q-card v-if="prescriptions.length === 0" flat bordered class="prescription-empty">
      <q-card-section class="text-center q-py-md">
        <q-icon name="local_pharmacy" size="32px" color="unik-text-faint" />
        <div class="q-mt-sm text-unik-text-muted">Belum ada resep. Klik "Tambah Resep" untuk memulai.</div>
      </q-card-section>
    </q-card>

    <q-list v-else dense bordered separator class="prescription-items">
      <q-item v-for="(rx, index) in prescriptions" :key="rx.obat_id + '_' + index">
        <q-item-section avatar>
          <q-btn
            flat
            round
            dense
            color="negative"
            icon="delete"
            @click="removePrescription(index)"
            aria-label="Hapus resep"
          />
        </q-item-section>
        <q-item-section>
          <q-select
            v-model="rx.obat_id"
            :options="obatOptions"
            option-value="id"
            option-label="nama_obat"
            emit-value
            map-options
            label="Obat *"
            outlined
            dense
            clearable
            :rules="[val => Boolean(val) || 'Obat wajib dipilih']"
            @update:model-value="updatePrescription(index, 'obat_id', $event)"
          />
          <div class="row q-col-gutter-sm" style="margin-top: 8px;">
            <div class="col-12 col-md-6">
              <q-input
                v-model="rx.dosis"
                label="Dosis *"
                outlined
                dense
                :rules="[val => Boolean(val) || 'Dosis wajib diisi']"
                @update:model-value="updatePrescription(index, 'dosis', $event)"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model="rx.frekuensi"
                label="Frekuensi *"
                outlined
                dense
                :rules="[val => Boolean(val) || 'Frekuensi wajib diisi']"
                @update:model-value="updatePrescription(index, 'frekuensi', $event)"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model="rx.durasi"
                label="Durasi (hari) *"
                outlined
                dense
                type="number"
                min="1"
                :rules="[val => Boolean(val) || 'Durasi wajib diisi', val => Number(val) >= 1 || 'Minimal 1 hari']"
                @update:model-value="updatePrescription(index, 'durasi', $event)"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model="rx.jumlah"
                label="Jumlah *"
                outlined
                dense
                type="number"
                min="1"
                :rules="[val => Boolean(val) || 'Jumlah wajib diisi', val => Number(val) >= 1 || 'Minimal 1']"
                @update:model-value="updatePrescription(index, 'jumlah', $event)"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="rx.aturan_pakai"
                label="Aturan Pakai *"
                outlined
                dense
                :rules="[val => Boolean(val) || 'Aturan pakai wajib diisi']"
                @update:model-value="updatePrescription(index, 'aturan_pakai', $event)"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="rx.catatan"
                label="Catatan (opsional)"
                outlined
                dense
                type="textarea"
                rows="2"
                @update:model-value="updatePrescription(index, 'catatan', $event)"
              />
            </div>
          </div>
        </q-item-section>
      </q-item>
    </q-list>
  </div>
</template>

<script setup>
const props = defineProps({
  prescriptions: { type: Array, default: () => [] },
  obatOptions: { type: Array, default: () => [] },
})

const emit = defineEmits(['update'])

function addPrescription() {
  emit('update', [...props.prescriptions, { obat_id: null, dosis: '', frekuensi: '', durasi: 1, jumlah: 1, aturan_pakai: '', catatan: '' }])
}

function removePrescription(index) {
  const newPrescriptions = [...props.prescriptions]
  newPrescriptions.splice(index, 1)
  emit('update', newPrescriptions)
}

function updatePrescription(index, field, value) {
  const newPrescriptions = [...props.prescriptions]
  newPrescriptions[index] = { ...newPrescriptions[index], [field]: value }
  emit('update', newPrescriptions)
}
</script>

<style scoped lang="scss">
.prescription-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.prescription-empty {
  border-radius: 10px;
  border-color: var(--unik-border);
  background: var(--unik-surface);
}

.prescription-items .q-item {
  padding: 12px;
}

.prescription-items .q-item__section--avatar {
  min-width: 44px;
}

.prescription-items .q-field__control {
  min-height: 48px;
}
</style>