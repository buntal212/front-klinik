<template>
  <div class="procedure-list">
    <div v-if="!readonly" class="row items-center justify-between q-mb-sm">
      <div class="text-subtitle2 text-weight-bold">Daftar Tindakan (ICD-9-CM)</div>
      <q-btn
        color="primary"
        unelevated
        no-caps
        dense
        icon="add"
        label="Tambah Tindakan"
        class="q-px-sm"
        @click="addProcedure"
      />
    </div>
    <div v-else class="text-subtitle2 text-weight-bold q-mb-sm">Daftar Tindakan (ICD-9-CM)</div>

    <div
      v-if="procedures.length === 0"
      class="text-body2 text-unik-text-muted q-pa-md bg-unik-surface-alt rounded-borders text-center"
    >
      Belum ada tindakan tercatat.
    </div>

    <div v-else class="column q-gutter-y-sm">
      <q-card v-for="(proc, index) in procedures" :key="index" flat bordered class="q-pa-sm">
        <div class="row q-col-gutter-sm items-start">
          <div class="col-12 col-md-5">
            <q-select
              behavior="menu"
              :model-value="proc.tindakan_id"
              :options="tindakanOptions"
              option-value="id"
              :option-label="formatTindakanLabel"
              emit-value
              map-options
              use-input
              input-debounce="300"
              label="Tindakan ICD-9-CM *"
              outlined
              dense
              :clearable="!readonly"
              :readonly="readonly"
              :rules="[(val) => Boolean(val) || 'Tindakan wajib dipilih']"
              @filter="(val, update) => emit('search-tindakan', val, update)"
              @update:model-value="updateProcedure(index, 'tindakan_id', $event)"
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-unik-text-muted">
                    Tindakan tidak ditemukan
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>
          <div class="col-12 col-sm-6 col-md-4">
            <q-select
              behavior="menu"
              :model-value="proc.tarif_id"
              :options="tarifOptions"
              option-value="id"
              :option-label="formatTarifLabel"
              emit-value
              map-options
              use-input
              input-debounce="300"
              label="Tarif (opsional)"
              outlined
              dense
              :clearable="!readonly"
              :readonly="readonly"
              @filter="(val, update) => emit('search-tarif', val, update)"
              @update:model-value="onSelectTarif(index, $event)"
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-unik-text-muted">
                    Tarif tidak ditemukan
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>
          <div class="col-4 col-sm-2 col-md-1">
            <q-input
              :model-value="proc.jumlah"
              type="number"
              label="Qty *"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[(val) => Number(val) >= 1 || 'Minimal 1']"
              @update:model-value="updateProcedure(index, 'jumlah', Number($event || 1))"
            />
          </div>
          <div class="col-6 col-sm-3 col-md-2">
            <q-input
              :model-value="proc.harga"
              type="number"
              label="Harga (Rp)"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[(val) => Number(val) >= 0 || 'Harga minimal 0']"
              @update:model-value="updateProcedure(index, 'harga', Number($event || 0))"
            />
          </div>
          <div class="col-10 col-sm-10 col-md-11">
            <q-input
              :model-value="proc.catatan"
              label="Catatan (opsional)"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
              @update:model-value="updateProcedure(index, 'catatan', $event)"
            />
          </div>
          <div v-if="!readonly" class="col-2 col-sm-2 col-md-1 text-right">
            <q-btn
              flat
              round
              dense
              color="negative"
              icon="delete"
              aria-label="Hapus tindakan"
              @click="removeProcedure(index)"
            />
          </div>
          <div class="col-12 text-right text-caption text-unik-text-muted">
            Subtotal:
            <span class="text-weight-bold text-unik-text">
              Rp {{ formatRupiah(Number(proc.jumlah || 0) * Number(proc.harga || 0)) }}
            </span>
          </div>
        </div>
      </q-card>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  procedures: { type: Array, default: () => [] },
  tindakanOptions: { type: Array, default: () => [] },
  tarifOptions: { type: Array, default: () => [] },
  readonly: { type: Boolean, default: false },
})

const emit = defineEmits(['update', 'search-tindakan', 'search-tarif'])

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID')
}

function formatTindakanLabel(opt) {
  if (!opt) return ''
  return opt.kode ? `${opt.kode} - ${opt.nama_id}` : opt.nama_id || ''
}

function formatTarifLabel(opt) {
  if (!opt) return ''
  return `${opt.nama_tarif} — Rp ${formatRupiah(opt.harga)}`
}

function addProcedure() {
  emit('update', [
    ...props.procedures,
    { tindakan_id: null, tarif_id: null, jumlah: 1, harga: 0, catatan: '' },
  ])
}

function removeProcedure(index) {
  const next = [...props.procedures]
  next.splice(index, 1)
  emit('update', next)
}

function updateProcedure(index, field, value) {
  const next = [...props.procedures]
  next[index] = { ...next[index], [field]: value }
  emit('update', next)
}

function onSelectTarif(index, tarifId) {
  const found = props.tarifOptions.find((t) => t.id === tarifId)
  const next = [...props.procedures]
  next[index] = {
    ...next[index],
    tarif_id: tarifId,
    harga: found ? Number(found.harga || 0) : next[index].harga,
  }
  emit('update', next)
}
</script>
