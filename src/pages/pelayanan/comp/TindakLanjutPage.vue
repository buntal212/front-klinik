<template>
  <q-card flat bordered>
    <q-card-section class="row items-center justify-between q-gutter-sm">
      <div class="row items-center q-gutter-sm">
        <q-icon name="assignment_turned_in" color="primary" size="24px" />
        <div>
          <div class="text-subtitle1 text-weight-bold">Edukasi & Tindak Lanjut / Pulang</div>
          <div class="text-caption text-unik-text-muted">
            Edukasi pasien (CarePlan), status pulang, kontrol ulang, dan rujukan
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
          <div class="text-caption text-unik-text-muted">Edukasi</div>
          <div class="text-body2">{{ visit?.examination?.edukasi || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Status Pulang</div>
          <div class="text-body2">{{ visit?.status_pulang || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Kode Status Pulang BPJS</div>
          <div class="text-body2">{{ visit?.kd_status_pulang_bpjs || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Tanggal Kontrol Ulang</div>
          <div class="text-body2">{{ visit?.tgl_kontrol_ulang || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Faskes Rujukan</div>
          <div class="text-body2">{{ visit?.faskes_rujukan || '-' }}</div>
        </div>
        <div class="col-12 col-md-6">
          <div class="text-caption text-unik-text-muted">Poli Rujukan</div>
          <div class="text-body2">{{ visit?.poli_rujukan || '-' }}</div>
        </div>
      </div>

      <q-separator class="q-my-sm" />
      <div class="text-caption text-unik-text-muted">
        Formulir lengkap Edukasi, Status Pulang, Kontrol Ulang (&lt;app-input-date&gt;), & Rujukan akan diimplementasikan pada Fase 2.
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
defineProps({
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
</script>
