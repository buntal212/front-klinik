<template>
  <q-toolbar class="bg-primary text-white q-px-md">
    <q-btn
      flat
      round
      dense
      icon="menu"
      aria-label="Toggle menu pelayanan"
      @click="emit('toggle-left-drawer')"
    />

    <q-toolbar-title class="q-ml-sm">
      <div class="row items-center no-wrap q-gutter-x-sm">
        <div class="ellipsis text-weight-bold text-body1">
          {{ visit?.patient_full_name || visit?.patient_name || 'Pasien' }}
        </div>
        <q-badge
          v-if="visit?.encounter_status"
          :color="statusColor"
          :label="statusLabel"
          class="text-weight-medium"
        />
      </div>
      <div class="text-caption text-white ellipsis" style="opacity: 0.85">
        RM: {{ visit?.medical_record_number || '-' }} • No. Reg: {{ visit?.visit_number || '-' }}
      </div>
    </q-toolbar-title>

    <q-btn
      v-if="canFinish && visit?.encounter_status !== 'finished'"
      unelevated
      dense
      no-caps
      color="positive"
      icon="check_circle"
      label="Selesaikan Layanan"
      class="q-px-sm q-mr-sm gt-xs"
      :loading="finishing"
      @click="emit('finish-encounter')"
    />
    <q-btn
      v-if="canFinish && visit?.encounter_status !== 'finished'"
      flat
      round
      dense
      icon="check_circle"
      color="white"
      class="xs q-mr-xs"
      :loading="finishing"
      aria-label="Selesaikan Layanan"
      @click="emit('finish-encounter')"
    >
      <q-tooltip>Selesaikan Layanan</q-tooltip>
    </q-btn>

    <q-btn
      flat
      round
      dense
      icon="badge"
      color="white"
      class="q-mr-xs"
      aria-label="Detail Pasien"
      @click="emit('toggle-right-drawer')"
    >
      <q-tooltip>Detail & Identitas Pasien</q-tooltip>
    </q-btn>

    <q-btn
      flat
      round
      dense
      icon="close"
      color="white"
      aria-label="Tutup dialog pelayanan"
      @click="emit('close')"
    >
      <q-tooltip>Tutup</q-tooltip>
    </q-btn>
  </q-toolbar>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  visit: {
    type: Object,
    default: null,
  },
  finishing: {
    type: Boolean,
    default: false,
  },
  canFinish: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['toggle-left-drawer', 'toggle-right-drawer', 'finish-encounter', 'close'])

const statusColor = computed(() => {
  const map = {
    planned: 'unik-text-muted',
    arrived: 'warning',
    'in-progress': 'info',
    finished: 'positive',
  }
  return map[props.visit?.encounter_status] || 'unik-text-muted'
})

const statusLabel = computed(() => {
  const map = {
    planned: 'Terjadwal',
    arrived: 'Tiba',
    'in-progress': 'Dilayani',
    finished: 'Selesai',
  }
  return map[props.visit?.encounter_status] || props.visit?.encounter_status || '-'
})
</script>
