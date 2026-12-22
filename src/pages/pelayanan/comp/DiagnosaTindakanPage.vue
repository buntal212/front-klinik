<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between q-gutter-sm">
      <div class="row items-center q-gutter-sm">
        <q-icon name="medical_services" color="primary" size="24px" />
        <div>
          <div class="text-subtitle1 text-weight-bold">Diagnosa & Tindakan</div>
          <div class="text-caption text-unik-text-muted">
            Diagnosa ICD-10 (Condition) dan tindakan ICD-9-CM (Procedure)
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

    <q-card-section class="q-gutter-y-md">
      <div>
        <div class="text-subtitle2 q-mb-xs">Diagnosa ({{ diagnoses.length }})</div>
        <q-list v-if="diagnoses.length" bordered separator>
          <q-item v-for="diag in diagnoses" :key="diag.id">
            <q-item-section>
              <q-item-label class="text-weight-medium">
                {{ diag.kode_icd ? `${diag.kode_icd} - ` : '' }}{{ diag.nama_diagnosa || '-' }}
              </q-item-label>
              <q-item-label caption>
                Jenis: {{ diag.jenis || '-' }} | Kasus: {{ diag.status_kasus || 'baru' }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
        <div v-else class="text-body2 text-unik-text-muted">Belum ada diagnosa tercatat.</div>
      </div>

      <div>
        <div class="text-subtitle2 q-mb-xs">Tindakan ({{ procedures.length }})</div>
        <q-list v-if="procedures.length" bordered separator>
          <q-item v-for="proc in procedures" :key="proc.id">
            <q-item-section>
              <q-item-label class="text-weight-medium">
                {{ proc.kode_icd9 ? `${proc.kode_icd9} - ` : '' }}{{ proc.nama_tindakan || '-' }}
              </q-item-label>
              <q-item-label caption>
                Jumlah: {{ proc.jumlah || 1 }} | Harga: Rp {{ Number(proc.harga || 0).toLocaleString('id-ID') }}
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
        <div v-else class="text-body2 text-unik-text-muted">Belum ada tindakan tercatat.</div>
      </div>

      <q-separator class="q-my-sm" />
      <div class="text-caption text-unik-text-muted">
        Integrasi penuh form DiagnosisList & ProcedureList akan diimplementasikan pada Fase 2.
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

const diagnoses = computed(() => (Array.isArray(props.visit?.diagnoses) ? props.visit.diagnoses : []))
const procedures = computed(() => (Array.isArray(props.visit?.procedures) ? props.visit.procedures : []))
</script>
