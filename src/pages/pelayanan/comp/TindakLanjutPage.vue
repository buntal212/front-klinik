<template>
  <q-form novalidate @submit.prevent="onSave">
    <q-card flat bordered class="unik-card">
      <q-card-section class="row items-center justify-between">
        <div class="row items-center q-gutter-sm">
          <q-icon name="assignment_turned_in" color="primary" size="24px" />
          <div>
            <div class="text-subtitle1 text-weight-bold">Edukasi & Tindak Lanjut / Pulang</div>
            <div class="text-caption text-unik-text-muted">
              Edukasi pasien (CarePlan), status pulang, kontrol ulang, dan rujukan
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

      <!-- EDUKASI -->
      <q-card-section>
        <div class="text-subtitle2 text-weight-bold q-mb-sm">Edukasi Pasien & Keluarga</div>
        <q-input
          v-model="form.edukasi"
          label="Edukasi Pasien & Keluarga (CarePlan)"
          placeholder="Diagnosa, cara minum obat, tanda bahaya, gaya hidup..."
          outlined
          type="textarea"
          rows="3"
          :readonly="readonly"
        />
      </q-card-section>

      <q-separator />

      <!-- STATUS PULANG & TINDAK LANJUT -->
      <q-card-section>
        <div class="text-subtitle2 text-weight-bold q-mb-sm">Status Pulang & Rencana Lanjutan</div>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-5">
            <q-select
              behavior="menu"
              v-model="form.status_pulang"
              :options="statusPulangOptions"
              emit-value
              map-options
              label="Status Pulang"
              outlined
              dense
              clearable
              :readonly="readonly"
              @update:model-value="onStatusPulangChange"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model="form.kd_status_pulang_bpjs"
              label="Kode Status Pulang BPJS"
              hint="Otomatis dari status pulang (opsional)"
              outlined
              dense
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-4">
            <DateInput
              v-model="form.tgl_kontrol_ulang"
              label="Tanggal Kontrol Ulang"
              dense
              clearable
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.faskes_rujukan"
              label="Faskes Rujukan"
              :hint="isRujuk ? 'Disarankan diisi untuk status rujukan / rawat inap' : 'Opsional'"
              outlined
              dense
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.poli_rujukan"
              label="Poli / Spesialis Rujukan"
              :hint="isRujuk ? 'Disarankan diisi untuk status rujukan' : 'Opsional'"
              outlined
              dense
              :readonly="readonly"
            />
          </div>
          <div class="col-12">
            <q-input
              v-model="form.catatan_tindak_lanjut"
              label="Catatan Tindak Lanjut"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <!-- REFERENSI BPJS -->
      <q-card-section>
        <div class="text-subtitle2 text-weight-bold q-mb-sm">Referensi BPJS (Opsional)</div>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.no_sep"
              label="No. SEP (FKTL)"
              outlined
              dense
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.no_kunjungan_pcare"
              label="No. Kunjungan PCare (FKTP)"
              outlined
              dense
              :readonly="readonly"
            />
          </div>
        </div>
      </q-card-section>

      <q-separator v-if="!readonly" />

      <q-card-actions v-if="!readonly" align="right" class="q-pa-md">
        <q-btn
          type="submit"
          unelevated
          no-caps
          color="primary"
          icon="save"
          label="Simpan Edukasi & Tindak Lanjut"
          :loading="saving"
        />
      </q-card-actions>
    </q-card>
  </q-form>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import DateInput from '@/components/DateInput.vue'
import { usePelayananStore } from '@/stores/pelayanan/pelayanan'
import { notifyErrorFrom, notifySuccess } from '@/utils/notify'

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

const pelayanan = usePelayananStore()

const statusPulangOptions = [
  { label: 'Berobat Jalan / Sembuh', value: 'berobat_jalan', bpjs: '3' },
  { label: 'Kontrol Ulang', value: 'kontrol_ulang', bpjs: '3' },
  { label: 'Rujuk Vertikal', value: 'rujuk_vertikal', bpjs: '4' },
  { label: 'Rujuk Internal', value: 'rujuk_internal', bpjs: '6' },
  { label: 'Rawat Inap', value: 'rawat_inap', bpjs: '4' },
  { label: 'Meninggal', value: 'meninggal', bpjs: '1' },
  { label: 'Atas Permintaan Sendiri (APS)', value: 'aps', bpjs: '2' },
]

const form = reactive({
  edukasi: '',
  status_pulang: null,
  kd_status_pulang_bpjs: '',
  tgl_kontrol_ulang: '',
  faskes_rujukan: '',
  poli_rujukan: '',
  catatan_tindak_lanjut: '',
  no_sep: '',
  no_kunjungan_pcare: '',
})

const isRujuk = computed(() =>
  ['rujuk_vertikal', 'rujuk_internal', 'rawat_inap'].includes(form.status_pulang),
)

function hydrateFromVisit(visit) {
  form.edukasi = visit?.examination?.edukasi || ''
  form.status_pulang = visit?.status_pulang || null
  form.kd_status_pulang_bpjs = visit?.kd_status_pulang_bpjs || ''
  form.tgl_kontrol_ulang = visit?.tgl_kontrol_ulang || ''
  form.faskes_rujukan = visit?.faskes_rujukan || ''
  form.poli_rujukan = visit?.poli_rujukan || ''
  form.catatan_tindak_lanjut = visit?.catatan_tindak_lanjut || ''
  form.no_sep = visit?.no_sep || ''
  form.no_kunjungan_pcare = visit?.no_kunjungan_pcare || ''
}

watch(() => props.visit, hydrateFromVisit, { immediate: true })

function onStatusPulangChange(val) {
  const found = statusPulangOptions.find((opt) => opt.value === val)
  if (found) {
    form.kd_status_pulang_bpjs = found.bpjs
  }
}

async function onSave() {
  if (!props.visit?.id || props.readonly) return

  const payload = {
    edukasi: form.edukasi || null,
    status_pulang: form.status_pulang || null,
    kd_status_pulang_bpjs: form.kd_status_pulang_bpjs || null,
    tgl_kontrol_ulang: form.tgl_kontrol_ulang || null,
    faskes_rujukan: form.faskes_rujukan || null,
    poli_rujukan: form.poli_rujukan || null,
    catatan_tindak_lanjut: form.catatan_tindak_lanjut || null,
    no_sep: form.no_sep || null,
    no_kunjungan_pcare: form.no_kunjungan_pcare || null,
  }

  try {
    await pelayanan.saveTindakLanjut(props.visit.id, payload)
    notifySuccess('Edukasi & tindak lanjut berhasil disimpan.')
  } catch (error) {
    notifyErrorFrom(error, 'Edukasi & tindak lanjut gagal disimpan.')
  }
}
</script>
