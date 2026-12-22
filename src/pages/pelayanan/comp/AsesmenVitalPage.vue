<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between q-gutter-sm">
      <div class="row items-center q-gutter-sm">
        <q-icon name="monitor_heart" color="primary" size="24px" />
        <div>
          <div class="text-subtitle1 text-weight-bold">Asesmen Awal & Tanda Vital</div>
          <div class="text-caption text-unik-text-muted">
            Anamnesis, alergi terstruktur (AllergyIntolerance), dan tanda vital (Observation)
          </div>
        </div>
      </div>
      <q-badge v-if="readonly" color="warning" text-color="dark" label="Hanya Lihat" />
    </q-card-section>

    <q-separator />

    <q-banner v-if="readonly" dense class="bg-unik-warning-soft text-unik-warning-strong q-ma-md rounded-borders">
      <template #avatar>
        <q-icon name="lock" />
      </template>
      Anda memiliki akses hanya lihat untuk menu ini.
    </q-banner>

    <q-card-section class="q-gutter-y-sm">
      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Keluhan Utama</div>
          <div class="text-body2">{{ visit?.chief_complaint || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Kesadaran</div>
          <div class="text-body2">{{ exam?.kesadaran || '-' }}</div>
        </div>
        <div class="col-6 col-sm-3">
          <div class="text-caption text-unik-text-muted">Tekanan Darah</div>
          <div class="text-body2">{{ bloodPressure }}</div>
        </div>
        <div class="col-6 col-sm-3">
          <div class="text-caption text-unik-text-muted">Nadi</div>
          <div class="text-body2">{{ vital?.heart_rate ? `${vital.heart_rate} x/mnt` : '-' }}</div>
        </div>
        <div class="col-6 col-sm-3">
          <div class="text-caption text-unik-text-muted">Suhu</div>
          <div class="text-body2">{{ vital?.temperature ? `${vital.temperature} °C` : '-' }}</div>
        </div>
        <div class="col-6 col-sm-3">
          <div class="text-caption text-unik-text-muted">SpO2</div>
          <div class="text-body2">{{ vital?.spo2 ? `${vital.spo2} %` : '-' }}</div>
        </div>
        <div class="col-6 col-sm-3">
          <div class="text-caption text-unik-text-muted">Lingkar Perut</div>
          <div class="text-body2">{{ exam?.lingkar_perut ? `${exam.lingkar_perut} cm` : '-' }}</div>
        </div>
        <div class="col-6 col-sm-3">
          <div class="text-caption text-unik-text-muted">IMT</div>
          <div class="text-body2">{{ exam?.imt || '-' }}</div>
        </div>
        <div class="col-12 col-sm-6">
          <div class="text-caption text-unik-text-muted">Jumlah Alergi Tercatat</div>
          <div class="text-body2">{{ allergiesCount }}</div>
        </div>
      </div>

      <q-separator class="q-my-sm" />
      <div class="text-caption text-unik-text-muted">
        Formulir lengkap Asesmen Awal, Alergi, & Tanda Vital akan diimplementasikan pada Fase 2.
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { computed } from 'vue'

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

const exam = computed(() => props.visit?.examination || null)
const vital = computed(() => exam.value?.vital_signs || null)
const bloodPressure = computed(() => {
  if (!vital.value?.systolic && !vital.value?.diastolic) return '-'
  return `${vital.value?.systolic || '-'} / ${vital.value?.diastolic || '-'} mmHg`
})
const allergiesCount = computed(() =>
  Array.isArray(exam.value?.allergies) ? exam.value.allergies.length : 0,
)
</script>
