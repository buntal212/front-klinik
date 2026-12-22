<template>
  <q-form novalidate @submit.prevent="onSave">
    <q-card flat bordered class="unik-card">
      <q-card-section class="row items-center justify-between">
        <div class="row items-center q-gutter-sm">
          <q-icon name="description" color="primary" size="24px" />
          <div>
            <div class="text-subtitle1 text-weight-bold">SOAP & Pemeriksaan Fisik</div>
            <div class="text-caption text-unik-text-muted">
              Subjective, Objective, pemeriksaan fisik terstruktur, Assessment, Plan, dan prognosa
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

      <!-- CATATAN SOAP -->
      <q-card-section>
        <div class="text-subtitle2 text-weight-bold q-mb-sm">Catatan SOAP</div>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.subjective"
              label="Subjective (S)"
              outlined
              type="textarea"
              rows="3"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.objective"
              label="Objective (O)"
              outlined
              type="textarea"
              rows="3"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.assessment"
              label="Assessment (A)"
              outlined
              type="textarea"
              rows="3"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.plan"
              label="Plan (P)"
              outlined
              type="textarea"
              rows="3"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-select
              behavior="menu"
              v-model="form.prognosa"
              :options="prognosaOptions"
              emit-value
              map-options
              label="Prognosa (Opsional BPJS PCare)"
              outlined
              dense
              clearable
              :readonly="readonly"
            />
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <!-- PEMERIKSAAN FISIK TERSTRUKTUR -->
      <q-card-section>
        <div class="text-subtitle2 text-weight-bold q-mb-sm">Pemeriksaan Fisik Terstruktur</div>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.pemeriksaan_fisik.kepala_leher"
              label="Kepala & Leher"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.pemeriksaan_fisik.thorax"
              label="Thorax"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.pemeriksaan_fisik.abdomen"
              label="Abdomen"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.pemeriksaan_fisik.ekstremitas"
              label="Ekstremitas"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.pemeriksaan_fisik.status_lokalis"
              label="Status Lokalis"
              outlined
              type="textarea"
              rows="2"
              :readonly="readonly"
            />
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="form.pemeriksaan_fisik.catatan"
              label="Catatan Pemeriksaan Fisik"
              outlined
              type="textarea"
              rows="2"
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
          label="Simpan SOAP & Pemeriksaan Fisik"
          :loading="saving"
        />
      </q-card-actions>
    </q-card>
  </q-form>
</template>

<script setup>
import { reactive, watch } from 'vue'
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

const prognosaOptions = [
  { label: 'Sanam (Sembuh)', value: 'Sanam (Sembuh)' },
  { label: 'Bonam (Baik)', value: 'Bonam (Baik)' },
  { label: 'Malam (Buruk)', value: 'Malam (Buruk)' },
  { label: 'Dubia ad Sanam/Bonam', value: 'Dubia ad Sanam/Bonam' },
  { label: 'Dubia ad Malam', value: 'Dubia ad Malam' },
]

const form = reactive({
  subjective: '',
  objective: '',
  assessment: '',
  plan: '',
  prognosa: null,
  pemeriksaan_fisik: {
    kepala_leher: '',
    thorax: '',
    abdomen: '',
    ekstremitas: '',
    status_lokalis: '',
    catatan: '',
  },
})

function hydrateFromVisit(visit) {
  const exam = visit?.examination || {}
  const fisik = exam.pemeriksaan_fisik || {}

  form.subjective = exam.subjective || ''
  form.objective = exam.objective || ''
  form.assessment = exam.assessment || ''
  form.plan = exam.plan || ''
  form.prognosa = exam.prognosa || null
  form.pemeriksaan_fisik = {
    kepala_leher: fisik.kepala_leher || '',
    thorax: fisik.thorax || '',
    abdomen: fisik.abdomen || '',
    ekstremitas: fisik.ekstremitas || '',
    status_lokalis: fisik.status_lokalis || '',
    catatan: fisik.catatan || '',
  }
}

watch(() => props.visit, hydrateFromVisit, { immediate: true })

async function onSave() {
  if (!props.visit?.id || props.readonly) return

  const payload = {
    subjective: form.subjective || null,
    objective: form.objective || null,
    assessment: form.assessment || null,
    plan: form.plan || null,
    prognosa: form.prognosa || null,
    pemeriksaan_fisik: { ...form.pemeriksaan_fisik },
  }

  try {
    await pelayanan.saveSoap(props.visit.id, payload)
    notifySuccess('SOAP & pemeriksaan fisik berhasil disimpan.')
  } catch (error) {
    notifyErrorFrom(error, 'SOAP & pemeriksaan fisik gagal disimpan.')
  }
}
</script>
