<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between q-gutter-sm">
      <div class="row items-center q-gutter-sm">
        <q-icon name="science" color="primary" size="24px" />
        <div>
          <div class="text-subtitle1 text-weight-bold">Order Lab / Penunjang</div>
          <div class="text-caption text-unik-text-muted">
            Permintaan laboratorium / radiologi (ServiceRequest) dan hasil (DiagnosticReport)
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
      <q-list v-if="labOrders.length" bordered separator>
        <q-item v-for="order in labOrders" :key="order.id">
          <q-item-section>
            <q-item-label class="text-weight-medium">
              {{ order.nama_pemeriksaan }}
            </q-item-label>
            <q-item-label caption>
              Jenis: {{ order.jenis }} | LOINC: {{ order.kode_loinc || '-' }} | Prioritas: {{ order.prioritas }}
            </q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-badge color="primary" :label="order.status" />
          </q-item-section>
        </q-item>
      </q-list>
      <div v-else class="text-body2 text-unik-text-muted">Belum ada order lab / penunjang tercatat.</div>

      <q-separator class="q-my-sm" />
      <div class="text-caption text-unik-text-muted">
        Formulir CRUD order lab / radiologi & input hasil akan diimplementasikan pada Fase 2.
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

const labOrders = computed(() => (Array.isArray(props.visit?.lab_orders) ? props.visit.lab_orders : []))
</script>
