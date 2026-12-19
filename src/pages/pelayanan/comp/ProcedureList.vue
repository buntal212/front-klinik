<template>
  <div class="procedure-list">
    <div class="row q-col-gutter-sm q-mb-md">
      <div class="col-12 col-sm-6">
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          size="sm"
          label="Tambah Tindakan"
          @click="addProcedure"
        />
      </div>
    </div>

    <q-card v-if="procedures.length === 0" flat bordered class="procedure-empty">
      <q-card-section class="text-center q-py-md">
        <q-icon name="medical_services" size="32px" color="unik-text-faint" />
        <div class="q-mt-sm text-unik-text-muted">Belum ada tindakan. Klik "Tambah Tindakan" untuk memulai.</div>
      </q-card-section>
    </q-card>

    <q-list v-else dense bordered separator class="procedure-items">
      <q-item v-for="(proc, index) in procedures" :key="proc.tindakan_id + '_' + index">
        <q-item-section avatar>
          <q-btn
            flat
            round
            dense
            color="negative"
            icon="delete"
            @click="removeProcedure(index)"
            aria-label="Hapus tindakan"
          />
        </q-item-section>
        <q-item-section>
          <q-select
            v-model="proc.tindakan_id"
            :options="tindakanOptions"
            option-value="id"
            option-label="nama_id"
            emit-value
            map-options
            label="Tindakan *"
            outlined
            dense
            clearable
            :rules="[val => Boolean(val) || 'Tindakan wajib dipilih']"
            @update:model-value="updateProcedure(index, 'tindakan_id', $event)"
          />
          <q-select
            v-model="proc.tarif_id"
            :options="tarifOptions"
            option-value="id"
            option-label="nama_tarif"
            emit-value
            map-options
            label="Tarif (opsional)"
            outlined
            dense
            clearable
            style="margin-top: 8px;"
            @update:model-value="updateProcedure(index, 'tarif_id', $event)"
          />
          <q-input
            v-model="proc.jumlah"
            type="number"
            min="1"
            label="Jumlah *"
            outlined
            dense
            style="margin-top: 8px;"
            :rules="[val => Boolean(val) || 'Jumlah wajib diisi', val => Number(val) >= 1 || 'Minimal 1']"
            @update:model-value="updateProcedure(index, 'jumlah', $event)"
          />
          <q-input
            v-model="proc.catatan"
            label="Catatan (opsional)"
            outlined
            dense
            type="textarea"
            rows="2"
            style="margin-top: 8px;"
            @update:model-value="updateProcedure(index, 'catatan', $event)"
          />
        </q-item-section>
      </q-item>
    </q-list>
  </div>
</template>

<script setup>
const props = defineProps({
  procedures: { type: Array, default: () => [] },
  tindakanOptions: { type: Array, default: () => [] },
  tarifOptions: { type: Array, default: () => [] },
})

const emit = defineEmits(['update'])

function addProcedure() {
  emit('update', [...props.procedures, { tindakan_id: null, tarif_id: null, jumlah: 1, catatan: '' }])
}

function removeProcedure(index) {
  const newProcedures = [...props.procedures]
  newProcedures.splice(index, 1)
  emit('update', newProcedures)
}

function updateProcedure(index, field, value) {
  const newProcedures = [...props.procedures]
  newProcedures[index] = { ...newProcedures[index], [field]: value }
  emit('update', newProcedures)
}
</script>

<style scoped lang="scss">
.procedure-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.procedure-empty {
  border-radius: 10px;
  border-color: var(--unik-border);
  background: var(--unik-surface);
}

.procedure-items .q-item {
  padding: 12px;
}

.procedure-items .q-item__section--avatar {
  min-width: 44px;
}
</style>