<template>
  <div class="prescription-list">
    <div v-if="!readonly" class="row items-center justify-between q-mb-sm">
      <div class="text-subtitle2 text-weight-bold">Daftar Obat E-Resep (KFA)</div>
      <q-btn
        color="primary"
        unelevated
        no-caps
        dense
        icon="add"
        label="Tambah Obat"
        class="q-px-sm"
        @click="addPrescription"
      />
    </div>
    <div v-else class="text-subtitle2 text-weight-bold q-mb-sm">Daftar Obat E-Resep (KFA)</div>

    <div
      v-if="prescriptions.length === 0"
      class="text-body2 text-unik-text-muted q-pa-md bg-unik-surface-alt rounded-borders text-center"
    >
      Belum ada obat dalam resep.
    </div>

    <div v-else class="column q-gutter-y-sm">
      <q-card v-for="(rx, index) in prescriptions" :key="index" flat bordered class="q-pa-sm">
        <div class="row q-col-gutter-sm items-start">
          <div class="col-12 col-md-6">
            <q-select
              behavior="menu"
              :model-value="rx.obat_id"
              :options="obatOptions"
              option-value="id"
              :option-label="formatObatLabel"
              emit-value
              map-options
              use-input
              input-debounce="300"
              label="Obat (Master KFA) *"
              outlined
              dense
              :clearable="!readonly"
              :readonly="readonly"
              :rules="[(val) => Boolean(val) || 'Obat wajib dipilih']"
              @filter="(val, update) => emit('search-obat', val, update)"
              @update:model-value="onSelectObat(index, $event)"
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-unik-text-muted">Obat tidak ditemukan</q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>
          <div class="col-6 col-md-3">
            <q-select
              behavior="menu"
              :model-value="rx.jenis_resep || 'non_racikan'"
              :options="jenisResepOptions"
              emit-value
              map-options
              label="Jenis Resep"
              outlined
              dense
              :readonly="readonly"
              @update:model-value="updatePrescription(index, 'jenis_resep', $event)"
            />
          </div>
          <div class="col-6 col-md-3">
            <q-select
              behavior="menu"
              :model-value="rx.rute_pemberian"
              :options="ruteOptions"
              label="Rute Pemberian"
              outlined
              dense
              clearable
              :readonly="readonly"
              @update:model-value="updatePrescription(index, 'rute_pemberian', $event)"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              :model-value="rx.dosis"
              label="Dosis"
              placeholder="mis. 500 mg"
              outlined
              dense
              :readonly="readonly"
              @update:model-value="updatePrescription(index, 'dosis', $event)"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              :model-value="rx.frekuensi"
              label="Frekuensi"
              placeholder="mis. 3x1"
              outlined
              dense
              :readonly="readonly"
              @update:model-value="updatePrescription(index, 'frekuensi', $event)"
            />
          </div>
          <div class="col-4 col-sm-4 col-md-2">
            <q-input
              :model-value="rx.durasi_hari"
              label="Durasi (hari)"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[
                (val) =>
                  val === '' ||
                  val === null ||
                  val === undefined ||
                  (Number(val) >= 1 && Number(val) <= 365) ||
                  'Durasi harus antara 1 sampai 365 hari.',
              ]"
              @update:model-value="
                updatePrescription(index, 'durasi_hari', $event ? Number($event) : null)
              "
            />
          </div>
          <div class="col-4 col-sm-4 col-md-2">
            <q-input
              :model-value="rx.jumlah"
              label="Jumlah *"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[(val) => Number(val) >= 1 || 'Minimal 1']"
              @update:model-value="updatePrescription(index, 'jumlah', Number($event || 1))"
            />
          </div>
          <div class="col-4 col-sm-8 col-md-2">
            <q-input
              :model-value="rx.harga"
              label="Harga (Rp)"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[(val) => Number(val) >= 0 || 'Harga minimal 0']"
              @update:model-value="updatePrescription(index, 'harga', Number($event || 0))"
            />
          </div>
          <div class="col-12">
            <q-input
              :model-value="rx.aturan_pakai"
              label="Aturan Pakai *"
              placeholder="mis. 3x1 tablet sesudah makan"
              outlined
              dense
              :readonly="readonly"
              :rules="[(val) => Boolean(String(val || '').trim()) || 'Aturan pakai wajib diisi']"
              @update:model-value="updatePrescription(index, 'aturan_pakai', $event)"
            />
          </div>
          <div class="col-10 col-md-11">
            <q-input
              :model-value="rx.catatan"
              label="Catatan (opsional)"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
              @update:model-value="updatePrescription(index, 'catatan', $event)"
            />
          </div>
          <div v-if="!readonly" class="col-2 col-md-1 text-right">
            <q-btn
              flat
              round
              dense
              color="negative"
              icon="delete"
              aria-label="Hapus resep"
              @click="removePrescription(index)"
            />
          </div>
          <div class="col-12 text-right text-caption text-unik-text-muted">
            Subtotal:
            <span class="text-weight-bold text-unik-text">
              Rp {{ formatRupiah(Number(rx.jumlah || 0) * Number(rx.harga || 0)) }}
            </span>
          </div>
        </div>
      </q-card>

      <div class="row justify-end q-pt-xs">
        <div class="text-subtitle2">
          Estimasi Total Resep:
          <span class="text-weight-bold text-primary">Rp {{ formatRupiah(totalHarga) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  prescriptions: { type: Array, default: () => [] },
  obatOptions: { type: Array, default: () => [] },
  readonly: { type: Boolean, default: false },
})

const emit = defineEmits(['update', 'search-obat'])

const jenisResepOptions = [
  { label: 'Non-Racikan', value: 'non_racikan' },
  { label: 'Racikan', value: 'racikan' },
]

const ruteOptions = ['Oral', 'Topikal', 'Injeksi', 'Inhalasi', 'Tetes', 'Suppositoria', 'Lainnya']

const totalHarga = computed(() =>
  props.prescriptions.reduce((sum, rx) => sum + Number(rx.jumlah || 0) * Number(rx.harga || 0), 0),
)

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID')
}

function formatObatLabel(opt) {
  if (!opt) return ''
  const prefix = opt.kode_kfa ? `[${opt.kode_kfa}] ` : ''
  const suffix = opt.satuan ? ` (${opt.satuan})` : ''
  return `${prefix}${opt.nama_obat || ''}${suffix}`
}

function addPrescription() {
  emit('update', [
    ...props.prescriptions,
    {
      obat_id: null,
      jenis_resep: 'non_racikan',
      dosis: '',
      frekuensi: '',
      durasi_hari: null,
      jumlah: 1,
      rute_pemberian: 'Oral',
      aturan_pakai: '',
      harga: 0,
      catatan: '',
    },
  ])
}

function removePrescription(index) {
  const next = [...props.prescriptions]
  next.splice(index, 1)
  emit('update', next)
}

function updatePrescription(index, field, value) {
  const next = [...props.prescriptions]
  next[index] = { ...next[index], [field]: value }
  emit('update', next)
}

function onSelectObat(index, obatId) {
  const found = props.obatOptions.find((o) => o.id === obatId)
  const next = [...props.prescriptions]
  next[index] = {
    ...next[index],
    obat_id: obatId,
    harga: found ? Number(found.harga || 0) : next[index].harga,
  }
  emit('update', next)
}
</script>
