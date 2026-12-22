<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between q-gutter-sm">
      <div class="row items-center q-gutter-sm">
        <q-icon name="description" color="primary" size="24px" />
        <div>
          <div class="text-subtitle1 text-weight-bold">SOAP & Pemeriksaan Fisik</div>
          <div class="text-caption text-unik-text-muted">
            Subjective, Objective, pemeriksaan fisik terstruktur, Assessment, Plan, dan prognosa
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
          <div class="text-caption text-unik-text-muted">Subjective (S)</div>
          <div class="text-body2">{{ exam?.subjective || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Objective (O)</div>
          <div class="text-body2">{{ exam?.objective || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Assessment (A)</div>
          <div class="text-body2">{{ exam?.assessment || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Plan (P)</div>
          <div class="text-body2">{{ exam?.plan || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Prognosa (BPJS PCare)</div>
          <div class="text-body2">{{ exam?.prognosa || '-' }}</div>
        </div>
      </div>

      <q-separator class="q-my-sm" />
      <div class="text-caption text-unik-text-muted">
        Formulir lengkap SOAP & Pemeriksaan Fisik terstruktur akan diimplementasikan pada Fase 2.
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
</script>
