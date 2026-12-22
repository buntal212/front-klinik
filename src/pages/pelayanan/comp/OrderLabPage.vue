<template>
  <div class="unik-form-body">
    <q-card flat bordered class="unik-card">
      <q-card-section class="row items-center justify-between">
        <div class="row items-center q-gutter-sm">
          <q-icon name="science" color="primary" size="24px" />
          <div>
            <div class="text-subtitle1 text-weight-bold">Order Lab / Penunjang</div>
            <div class="text-caption text-unik-text-muted">
              Permintaan laboratorium / radiologi (ServiceRequest) dan hasil (DiagnosticReport)
            </div>
          </div>
        </div>
        <q-badge
          v-if="readonly"
          color="unik-warning-soft"
          text-color="unik-warning-strong"
          label="Hanya Lihat"
        />
      </q-card-section>

      <q-separator />

      <q-banner
        v-if="readonly"
        dense
        class="bg-unik-warning-soft text-unik-warning-strong q-ma-md rounded-borders"
      >
        <template #avatar>
          <q-icon name="lock" />
        </template>
        Anda memiliki akses hanya lihat untuk menu ini.
      </q-banner>

      <!-- FORM TAMBAH / EDIT ORDER -->
      <q-form v-if="!readonly" novalidate @submit.prevent="onSave">
        <q-card-section>
          <div class="row items-center justify-between q-mb-sm">
            <div class="text-subtitle2 text-weight-bold">
              {{ editingId ? 'Edit Order & Input Hasil' : 'Tambah Order Penunjang Baru' }}
            </div>
            <q-btn
              v-if="editingId"
              flat
              dense
              no-caps
              color="primary"
              icon="close"
              label="Batal Edit"
              @click="resetForm"
            />
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4 col-md-3">
              <q-select
                behavior="menu"
                v-model="form.jenis"
                :options="jenisOptions"
                emit-value
                map-options
                label="Jenis *"
                outlined
                dense
                :rules="[(val) => Boolean(val) || 'Wajib dipilih']"
              />
            </div>
            <div class="col-12 col-sm-8 col-md-5">
              <q-input
                v-model="form.nama_pemeriksaan"
                label="Nama Pemeriksaan *"
                placeholder="mis. Darah Lengkap / Foto Thorax PA"
                outlined
                dense
                :rules="[(val) => Boolean(String(val || '').trim()) || 'Wajib diisi']"
              />
            </div>
            <div class="col-6 col-sm-6 col-md-2">
              <q-input
                v-model="form.kode_loinc"
                label="Kode LOINC"
                hint="Kode LOINC SatuSehat"
                outlined
                dense
              />
            </div>
            <div class="col-6 col-sm-6 col-md-2">
              <q-select
                behavior="menu"
                v-model="form.prioritas"
                :options="prioritasOptions"
                emit-value
                map-options
                label="Prioritas"
                outlined
                dense
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="form.catatan_klinis"
                label="Catatan Klinis / Indikasi"
                outlined
                type="textarea"
                rows="2"
              />
            </div>

            <template v-if="editingId">
              <div class="col-12">
                <q-separator class="q-my-xs" />
                <div class="text-caption text-weight-bold text-unik-text-muted q-mt-xs">
                  Status & Hasil Pemeriksaan (DiagnosticReport)
                </div>
              </div>
              <div class="col-12 col-sm-4">
                <q-select
                  behavior="menu"
                  v-model="form.status"
                  :options="statusOptions"
                  emit-value
                  map-options
                  label="Status"
                  outlined
                  dense
                />
              </div>
              <div class="col-6 col-sm-4">
                <q-input v-model="form.nilai_rujukan" label="Nilai Rujukan" outlined dense />
              </div>
              <div class="col-6 col-sm-4">
                <q-input v-model="form.satuan_hasil" label="Satuan Hasil" outlined dense />
              </div>
              <div class="col-12">
                <q-input
                  v-model="form.hasil"
                  label="Hasil Pemeriksaan"
                  outlined
                  type="textarea"
                  rows="2"
                />
              </div>
            </template>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn
            type="submit"
            unelevated
            no-caps
            color="primary"
            :icon="editingId ? 'save' : 'add'"
            :label="editingId ? 'Simpan Perubahan' : 'Tambah Order'"
            :loading="saving"
          />
        </q-card-actions>
      </q-form>

      <q-separator />

      <!-- DAFTAR ORDER -->
      <q-card-section>
        <div class="text-subtitle2 text-weight-bold q-mb-sm">
          Daftar Order Penunjang ({{ labOrders.length }})
        </div>

        <q-list v-if="labOrders.length" bordered separator class="rounded-borders">
          <q-item v-for="order in labOrders" :key="order.id" class="q-py-sm">
            <q-item-section>
              <q-item-label class="row items-center q-gutter-x-sm">
                <q-badge
                  :color="order.jenis === 'radiologi' ? 'purple' : 'teal'"
                  :label="order.jenis === 'radiologi' ? 'Radiologi' : 'Lab'"
                />
                <span class="text-weight-bold">{{ order.nama_pemeriksaan }}</span>
                <q-badge
                  v-if="order.prioritas && order.prioritas !== 'routine'"
                  color="negative"
                  :label="order.prioritas.toUpperCase()"
                />
              </q-item-label>
              <q-item-label caption class="q-mt-xs">
                LOINC: {{ order.kode_loinc || '-' }} | Prioritas: {{ order.prioritas || 'routine' }}
              </q-item-label>
              <q-item-label v-if="order.catatan_klinis" caption>
                Catatan: {{ order.catatan_klinis }}
              </q-item-label>
              <q-item-label v-if="order.hasil" class="text-body2 q-mt-xs">
                <strong>Hasil:</strong> {{ order.hasil }}
                <span v-if="order.satuan_hasil"> {{ order.satuan_hasil }}</span>
                <span v-if="order.nilai_rujukan" class="text-unik-text-muted">
                  (Rujukan: {{ order.nilai_rujukan }})
                </span>
              </q-item-label>
            </q-item-section>
            <q-item-section side>
              <div class="row items-center q-gutter-x-xs">
                <q-badge :color="statusColor(order.status)" :label="statusLabel(order.status)" />
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  color="primary"
                  icon="edit"
                  aria-label="Edit order"
                  @click="startEdit(order)"
                >
                  <q-tooltip>Edit / Input Hasil</q-tooltip>
                </q-btn>
                <q-btn
                  v-if="!readonly"
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete"
                  aria-label="Hapus order"
                  @click="onDelete(order)"
                >
                  <q-tooltip>Hapus Order</q-tooltip>
                </q-btn>
              </div>
            </q-item-section>
          </q-item>
        </q-list>
        <div
          v-else
          class="text-body2 text-unik-text-muted q-pa-md bg-unik-surface-alt rounded-borders text-center"
        >
          Belum ada order lab / penunjang tercatat.
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { usePelayananStore } from '@/stores/pelayanan/pelayanan'
import { notifyError, notifyErrorFrom, notifySuccess } from '@/utils/notify'

const props = defineProps({
  visit: {
    type: Object,
    default: null,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  saving: {
    type: Boolean,
    default: false,
  },
})

const $q = useQuasar()
const pelayanan = usePelayananStore()

const jenisOptions = [
  { label: 'Laboratorium', value: 'lab' },
  { label: 'Radiologi', value: 'radiologi' },
]

const prioritasOptions = [
  { label: 'Rutin', value: 'routine' },
  { label: 'Cito / Urgent', value: 'urgent' },
  { label: 'Segera / STAT', value: 'stat' },
]

const statusOptions = [
  { label: 'Dipesan (Ordered)', value: 'ordered' },
  { label: 'Diproses', value: 'in_progress' },
  { label: 'Selesai', value: 'completed' },
  { label: 'Dibatalkan', value: 'cancelled' },
]

const editingId = ref(null)

const form = reactive({
  jenis: 'lab',
  nama_pemeriksaan: '',
  kode_loinc: '',
  prioritas: 'routine',
  catatan_klinis: '',
  status: 'ordered',
  hasil: '',
  nilai_rujukan: '',
  satuan_hasil: '',
})

const labOrders = computed(() =>
  Array.isArray(props.visit?.lab_orders) ? props.visit.lab_orders : [],
)

function statusColor(status) {
  const map = {
    ordered: 'orange',
    in_progress: 'info',
    completed: 'positive',
    cancelled: 'grey-7',
  }
  return map[status] || 'grey-6'
}

function statusLabel(status) {
  const found = statusOptions.find((s) => s.value === status)
  return found ? found.label : status || '-'
}

function resetForm() {
  editingId.value = null
  form.jenis = 'lab'
  form.nama_pemeriksaan = ''
  form.kode_loinc = ''
  form.prioritas = 'routine'
  form.catatan_klinis = ''
  form.status = 'ordered'
  form.hasil = ''
  form.nilai_rujukan = ''
  form.satuan_hasil = ''
}

function startEdit(order) {
  editingId.value = order.id
  form.jenis = order.jenis || 'lab'
  form.nama_pemeriksaan = order.nama_pemeriksaan || ''
  form.kode_loinc = order.kode_loinc || ''
  form.prioritas = order.prioritas || 'routine'
  form.catatan_klinis = order.catatan_klinis || ''
  form.status = order.status || 'ordered'
  form.hasil = order.hasil || ''
  form.nilai_rujukan = order.nilai_rujukan || ''
  form.satuan_hasil = order.satuan_hasil || ''
}

async function onSave() {
  if (!props.visit?.id || props.readonly) return

  if (!String(form.nama_pemeriksaan || '').trim()) {
    notifyError('Nama pemeriksaan wajib diisi.')
    return
  }

  const payload = {
    ...(editingId.value ? { id: editingId.value } : {}),
    jenis: form.jenis,
    nama_pemeriksaan: String(form.nama_pemeriksaan).trim(),
    kode_loinc: form.kode_loinc || null,
    prioritas: form.prioritas || 'routine',
    catatan_klinis: form.catatan_klinis || null,
    status: form.status || 'ordered',
    hasil: form.hasil || null,
    nilai_rujukan: form.nilai_rujukan || null,
    satuan_hasil: form.satuan_hasil || null,
  }

  try {
    await pelayanan.saveOrderLab(props.visit.id, payload)
    notifySuccess(
      editingId.value ? 'Order penunjang berhasil diperbarui.' : 'Order penunjang ditambahkan.',
    )
    resetForm()
  } catch (error) {
    notifyErrorFrom(error, 'Order penunjang gagal disimpan.')
  }
}

function onDelete(order) {
  if (!props.visit?.id || !order?.id || props.readonly) return

  $q.dialog({
    title: 'Hapus Order Penunjang',
    message: `Hapus order "${order.nama_pemeriksaan}"?`,
    cancel: { flat: true, label: 'Batal' },
    ok: { unelevated: true, color: 'negative', label: 'Hapus' },
    persistent: true,
  }).onOk(async () => {
    try {
      await pelayanan.deleteOrderLab(props.visit.id, order.id)
      if (editingId.value === order.id) resetForm()
      notifySuccess('Order penunjang berhasil dihapus.')
    } catch (error) {
      notifyErrorFrom(error, 'Order penunjang gagal dihapus.')
    }
  })
}
</script>
