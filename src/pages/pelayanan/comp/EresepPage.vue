<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between q-gutter-sm">
      <div class="row items-center q-gutter-sm">
        <q-icon name="medication" color="primary" size="24px" />
        <div>
          <div class="text-subtitle1 text-weight-bold">E-Resep</div>
          <div class="text-caption text-unik-text-muted">
            Peresepan obat master KFA (MedicationRequest) dengan dosis, frekuensi, dan durasi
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
      <q-list v-if="prescriptions.length" bordered separator>
        <q-item v-for="rx in prescriptions" :key="rx.id">
          <q-item-section>
            <q-item-label class="text-weight-medium">
              {{ rx.kode_kfa ? `[${rx.kode_kfa}] ` : '' }}{{ rx.nama_obat || '-' }}
            </q-item-label>
            <q-item-label caption>
              {{ rx.jenis_resep === 'racikan' ? 'Racikan' : 'Non-Racikan' }} |
              Jumlah: {{ rx.jumlah || 1 }} {{ rx.satuan || '' }} |
              Aturan: {{ rx.aturan_pakai || '-' }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
      <div v-else class="text-body2 text-unik-text-muted">Belum ada resep tercatat.</div>

      <q-separator class="q-my-sm" />
      <div class="text-caption text-unik-text-muted">
        Integrasi penuh form PrescriptionList dengan lookup obat KFA akan diimplementasikan pada Fase 2.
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

const prescriptions = computed(() =>
  Array.isArray(props.visit?.prescriptions) ? props.visit.prescriptions : [],
)
</script>
