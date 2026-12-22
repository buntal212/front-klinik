<template>
  <q-form novalidate @submit.prevent="onSave">
    <q-card flat bordered class="unik-card">
      <q-card-section class="row items-center justify-between">
        <div class="row items-center q-gutter-sm">
          <q-icon name="monitor_heart" color="primary" size="24px" />
          <div>
            <div class="text-subtitle1 text-weight-bold">Asesmen Awal & Tanda Vital</div>
            <div class="text-caption text-unik-text-muted">
              Anamnesis, alergi terstruktur (AllergyIntolerance), dan tanda vital (Observation)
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

      <!-- ANAMNESIS -->
      <q-card-section>
        <div class="text-subtitle2 text-weight-bold q-mb-sm">Anamnesis</div>
        <div class="row q-col-gutter-md">
          <div class="col-12">
            <q-input
              v-model="form.chief_complaint"
              label="Keluhan Utama"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.riwayat_penyakit_sekarang"
              label="Riwayat Penyakit Sekarang"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.riwayat_penyakit_dahulu"
              label="Riwayat Penyakit Dahulu"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.riwayat_penyakit_keluarga"
              label="Riwayat Penyakit Keluarga"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.riwayat_pengobatan"
              label="Riwayat Pengobatan"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model.number="form.lama_sakit_hari"
              label="Lama Sakit (hari)"
              hint="Opsional (BPJS PCare)"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(0, 36500)]"
            />
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <!-- ALERGI TERSTRUKTUR -->
      <q-card-section>
        <div class="row items-center justify-between q-mb-sm">
          <div>
            <div class="text-subtitle2 text-weight-bold">Riwayat Alergi (AllergyIntolerance)</div>
            <div class="text-caption text-unik-text-muted">
              Catat alergi obat, makanan, lingkungan, atau biologis secara terstruktur
            </div>
          </div>
          <q-btn
            v-if="!readonly"
            color="primary"
            unelevated
            no-caps
            dense
            icon="add"
            label="Tambah Alergi"
            class="q-px-sm"
            @click="addAllergy"
          />
        </div>

        <div
          v-if="form.allergies.length === 0"
          class="text-body2 text-unik-text-muted q-pa-md bg-unik-surface-alt rounded-borders text-center"
        >
          Belum ada riwayat alergi tercatat.
        </div>

        <div v-else class="column q-gutter-y-sm">
          <q-card v-for="(item, idx) in form.allergies" :key="idx" flat bordered class="q-pa-sm">
            <div class="row q-col-gutter-sm items-start">
              <div class="col-12 col-sm-6 col-md-2">
                <q-select
                  behavior="menu"
                  v-model="item.kategori"
                  :options="kategoriAlergiOptions"
                  emit-value
                  map-options
                  label="Kategori *"
                  outlined
                  dense
                  :readonly="readonly"
                  :rules="[(val) => Boolean(val) || 'Wajib dipilih']"
                />
              </div>
              <div class="col-12 col-sm-6 col-md-3">
                <q-input
                  v-model="item.alergen"
                  label="Alergen *"
                  outlined
                  dense
                  :readonly="readonly"
                  :rules="[(val) => Boolean(String(val || '').trim()) || 'Wajib diisi']"
                />
              </div>
              <div class="col-12 col-sm-6 col-md-3">
                <q-input v-model="item.reaksi" label="Reaksi" outlined dense :readonly="readonly" />
              </div>
              <div class="col-10 col-sm-5 col-md-3">
                <q-select
                  behavior="menu"
                  v-model="item.keparahan"
                  :options="keparahanOptions"
                  emit-value
                  map-options
                  label="Keparahan"
                  outlined
                  dense
                  clearable
                  :readonly="readonly"
                />
              </div>
              <div v-if="!readonly" class="col-2 col-sm-1 col-md-1 text-right">
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete"
                  aria-label="Hapus alergi"
                  @click="removeAllergy(idx)"
                />
              </div>
            </div>
          </q-card>
        </div>
      </q-card-section>

      <q-separator />

      <!-- TANDA VITAL -->
      <q-card-section>
        <div class="text-subtitle2 text-weight-bold q-mb-sm">Tanda Vital (Observation)</div>
        <div class="row q-col-gutter-md">
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.vital_signs.systolic"
              label="Sistol (mmHg)"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(40, 300)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.vital_signs.diastolic"
              label="Diastol (mmHg)"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(20, 200)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.vital_signs.heart_rate"
              label="Nadi (x/mnt)"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(20, 250)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.vital_signs.respiratory_rate"
              label="Pernapasan / RR (x/mnt)"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(5, 80)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.vital_signs.temperature"
              label="Suhu (°C)"
              type="number"
              step="0.1"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(30, 45)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.vital_signs.spo2"
              label="SpO2 (%)"
              type="number"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(50, 100)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.vital_signs.weight"
              label="Berat Badan (kg)"
              type="number"
              step="0.1"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(1, 500)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.vital_signs.height"
              label="Tinggi Badan (cm)"
              type="number"
              step="0.1"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(30, 250)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <q-input
              v-model.number="form.lingkar_perut"
              label="Lingkar Perut (cm)"
              hint="Opsional (BPJS PCare)"
              type="number"
              step="0.1"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[rangeRule(20, 250)]"
            />
          </div>
          <div class="col-6 col-sm-4 col-md-3">
            <div class="q-pa-xs rounded-borders bg-unik-surface-alt" style="min-height: 40px">
              <div class="text-caption text-unik-text-muted">IMT (Otomatis)</div>
              <div class="row items-center q-gutter-x-sm">
                <span class="text-body2 text-weight-bold">{{ computedImt ?? '-' }}</span>
                <q-badge v-if="imtCategory" :color="imtCategory.color" :label="imtCategory.label" />
              </div>
            </div>
          </div>
          <div class="col-12 col-sm-8 col-md-6">
            <q-select
              behavior="menu"
              v-model="form.kesadaran"
              :options="kesadaranOptions"
              emit-value
              map-options
              label="Kesadaran (Opsional BPJS PCare)"
              outlined
              dense
              clearable
              :readonly="readonly"
              @update:model-value="onKesadaranChange"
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
          label="Simpan Asesmen & Vital Sign"
          :loading="saving"
        />
      </q-card-actions>
    </q-card>
  </q-form>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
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

const pelayanan = usePelayananStore()

function rangeRule(min, max) {
  return (val) => {
    if (val === '' || val === null || val === undefined) return true
    const num = Number(val)
    if (Number.isNaN(num)) return 'Harus berupa angka.'
    if (num < min) return `Nilai minimal ${min}.`
    if (max !== undefined && num > max) return `Nilai maksimal ${max}.`
    return true
  }
}

const kategoriAlergiOptions = [
  { label: 'Obat', value: 'medication' },
  { label: 'Makanan', value: 'food' },
  { label: 'Lingkungan', value: 'environment' },
  { label: 'Biologis', value: 'biologic' },
]

const keparahanOptions = [
  { label: 'Ringan', value: 'mild' },
  { label: 'Sedang', value: 'moderate' },
  { label: 'Berat', value: 'severe' },
]

const kesadaranOptions = [
  { label: 'Compos Mentis (01)', value: 'Compos Mentis', kode: '01' },
  { label: 'Somnolen (02)', value: 'Somnolen', kode: '02' },
  { label: 'Sopor (03)', value: 'Sopor', kode: '03' },
  { label: 'Koma (04)', value: 'Koma', kode: '04' },
]

const form = reactive({
  chief_complaint: '',
  riwayat_penyakit_sekarang: '',
  riwayat_penyakit_dahulu: '',
  riwayat_penyakit_keluarga: '',
  riwayat_pengobatan: '',
  lama_sakit_hari: null,
  allergies: [],
  vital_signs: {
    systolic: null,
    diastolic: null,
    heart_rate: null,
    respiratory_rate: null,
    temperature: null,
    spo2: null,
    weight: null,
    height: null,
  },
  kesadaran: null,
  kd_sadar_bpjs: null,
  lingkar_perut: null,
})

function toNum(val) {
  if (val === '' || val === null || val === undefined) return null
  const num = Number(val)
  return Number.isFinite(num) ? num : null
}

function hydrateFromVisit(visit) {
  const exam = visit?.examination || {}
  const vital = exam.vital_signs || {}

  form.chief_complaint = visit?.chief_complaint || ''
  form.riwayat_penyakit_sekarang = exam.riwayat_penyakit_sekarang || ''
  form.riwayat_penyakit_dahulu = exam.riwayat_penyakit_dahulu || ''
  form.riwayat_penyakit_keluarga = exam.riwayat_penyakit_keluarga || ''
  form.riwayat_pengobatan = exam.riwayat_pengobatan || ''
  form.lama_sakit_hari = toNum(exam.lama_sakit_hari)

  form.allergies = Array.isArray(exam.allergies)
    ? exam.allergies.map((a) => ({
        kategori: a?.kategori || 'medication',
        alergen: a?.alergen || '',
        reaksi: a?.reaksi || '',
        keparahan: a?.keparahan || null,
      }))
    : []

  form.vital_signs = {
    systolic: toNum(vital.systolic),
    diastolic: toNum(vital.diastolic),
    heart_rate: toNum(vital.heart_rate),
    respiratory_rate: toNum(vital.respiratory_rate),
    temperature: toNum(vital.temperature),
    spo2: toNum(vital.spo2),
    weight: toNum(vital.weight),
    height: toNum(vital.height),
  }

  form.kesadaran = exam.kesadaran || null
  form.kd_sadar_bpjs = exam.kd_sadar_bpjs || null
  form.lingkar_perut = toNum(exam.lingkar_perut)
}

watch(() => props.visit, hydrateFromVisit, { immediate: true })

const computedImt = computed(() => {
  const w = Number(form.vital_signs.weight)
  const h = Number(form.vital_signs.height)
  if (!w || !h || w <= 0 || h <= 0) return null
  const hm = h / 100
  return Number((w / (hm * hm)).toFixed(2))
})

const imtCategory = computed(() => {
  const v = computedImt.value
  if (v === null) return null
  if (v < 18.5) return { label: 'Kurus', color: 'info' }
  if (v < 25) return { label: 'Normal', color: 'positive' }
  if (v < 30) return { label: 'Gemuk', color: 'warning' }
  return { label: 'Obesitas', color: 'negative' }
})

function onKesadaranChange(val) {
  const found = kesadaranOptions.find((opt) => opt.value === val)
  form.kd_sadar_bpjs = found ? found.kode : null
}

function addAllergy() {
  form.allergies.push({
    kategori: 'medication',
    alergen: '',
    reaksi: '',
    keparahan: null,
  })
}

function removeAllergy(idx) {
  form.allergies.splice(idx, 1)
}

async function onSave() {
  if (!props.visit?.id || props.readonly) return

  const invalidAllergy = form.allergies.find((a) => !a.kategori || !String(a.alergen || '').trim())
  if (invalidAllergy) {
    notifyError('Lengkapi kategori dan nama alergen pada setiap baris alergi.')
    return
  }

  const vitalClean = Object.fromEntries(
    Object.entries(form.vital_signs).map(([k, v]) => [k, toNum(v)]),
  )

  const payload = {
    chief_complaint: form.chief_complaint || null,
    riwayat_penyakit_sekarang: form.riwayat_penyakit_sekarang || null,
    riwayat_penyakit_dahulu: form.riwayat_penyakit_dahulu || null,
    riwayat_penyakit_keluarga: form.riwayat_penyakit_keluarga || null,
    riwayat_pengobatan: form.riwayat_pengobatan || null,
    lama_sakit_hari: toNum(form.lama_sakit_hari),
    allergies: form.allergies.map((a) => ({
      kategori: a.kategori,
      alergen: String(a.alergen || '').trim(),
      reaksi: a.reaksi || null,
      keparahan: a.keparahan || null,
    })),
    vital_signs: vitalClean,
    kesadaran: form.kesadaran || null,
    kd_sadar_bpjs: form.kd_sadar_bpjs || null,
    lingkar_perut: toNum(form.lingkar_perut),
    imt: computedImt.value,
  }

  try {
    await pelayanan.saveAsesmenVital(props.visit.id, payload)
    notifySuccess('Asesmen awal & tanda vital berhasil disimpan.')
  } catch (error) {
    notifyErrorFrom(error, 'Asesmen awal & tanda vital gagal disimpan.')
  }
}
</script>
