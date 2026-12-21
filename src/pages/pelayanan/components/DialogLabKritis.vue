<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    transition-show="scale"
    transition-hide="scale"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card style="width: 720px; max-width: 95vw;" class="rounded-borders">
      <!-- HEADER -->
      <q-card-section class="bg-negative text-white q-py-sm">
        <div class="row items-center justify-between no-wrap">
          <div class="row items-center q-gutter-x-sm">
            <q-avatar size="36px" color="white" text-color="negative" icon="warning" class="shadow-2" />
            <div>
              <div class="text-weight-bolder f-14">
                PERINGATAN: HASIL LAB NILAI KRITIS (L / H)
              </div>
              <div class="text-caption text-red-1 f-11">
                Pasien: <strong>{{ pasien?.nama }}</strong> (RM: {{ pasien?.norm }} | Noreg: {{ pasien?.noreg }})
              </div>
            </div>
          </div>
          <q-btn flat round dense icon="close" color="white" @click="$emit('update:modelValue', false)">
            <q-tooltip class="bg-dark text-white">Tutup Peringatan</q-tooltip>
          </q-btn>
        </div>
      </q-card-section>

      <!-- BODY -->
      <q-card-section class="q-pa-md scroll" style="max-height: 75vh;">
        <!-- BANNER STATUS SPO -->
        <div
          class="q-pa-sm rounded-borders q-mb-md"
          :class="isOverdue ? 'bg-red-1 border-red' : 'bg-amber-1 border-amber'"
        >
          <div class="row items-start no-wrap q-gutter-x-sm">
            <q-icon
              :name="isOverdue ? 'error' : 'schedule'"
              size="28px"
              :color="isOverdue ? 'negative' : 'warning'"
              class="q-mt-xs"
            />
            <div class="column col">
              <div class="row items-center q-gutter-x-sm q-mb-xs">
                <span class="text-weight-bold f-13" :class="isOverdue ? 'text-negative' : 'text-amber-10'">
                  {{ isOverdue ? 'STATUS: MELEBIHI BATAS WAKTU STANDAR SPO (> 30 MENIT)' : 'STATUS: DALAM BATAS WAKTU SPO (≤ 30 MENIT)' }}
                </span>
                <q-badge
                  :color="isOverdue ? 'negative' : 'warning'"
                  :label="timeElapsedText"
                  class="text-weight-bold text-white"
                />
              </div>
              <div class="text-caption text-grey-9 f-12" style="line-height: 1.4;">
                <span v-if="isOverdue">
                  Hasil laboratorium dengan nilai kritis telah muncul sejak <strong>{{ timeElapsedText }}</strong> (Waktu Hasil: <strong>{{ latestTimeFormatted }}</strong>).
                  Berdasarkan SPO Rumah Sakit, batas waktu maksimal pelaporan kondisi kritis adalah <strong>30 menit</strong>.
                  <span class="text-negative text-weight-bolder"> Perawat yang bertugas wajib SEGERA melakukan Konsul Spesialis (Advis DPJP)!</span>
                </span>
                <span v-else>
                  Hasil laboratorium dengan nilai kritis baru muncul <strong>{{ timeElapsedText }}</strong> (Waktu Hasil: <strong>{{ latestTimeFormatted }}</strong>).
                  Sisa waktu toleransi SPO pelaporan/konsul adalah <strong>{{ remainingMinutes }} Menit</strong>. Segera laporkan ke DPJP untuk advis lanjutan.
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- DAFTAR NILAI KRITIS -->
        <div class="text-weight-bold text-grey-9 q-mb-xs f-12 flex items-center justify-between">
          <span>Daftar Parameter Pemeriksaan Nilai Kritis:</span>
          <span class="text-caption text-grey-7">Total: {{ criticalItems.length }} Parameter</span>
        </div>

        <q-markup-table dense flat bordered separator="cell" class="rounded-borders q-mb-md">
          <thead class="bg-grey-2">
            <tr>
              <th class="text-left" style="width: 5%;">No</th>
              <th class="text-left">Pemeriksaan</th>
              <th class="text-center" style="width: 20%;">Hasil</th>
              <th class="text-center" style="width: 25%;">Nilai Normal & Satuan</th>
              <th class="text-left" style="width: 25%;">Waktu Hasil</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in criticalItems" :key="idx">
              <td class="text-center">{{ idx + 1 }}</td>
              <td class="text-weight-bold">
                {{ item.pemeriksaan }}
                <div class="text-caption text-grey-6 f-10">Nota: {{ item.nota }}</div>
              </td>
              <td class="text-center">
                <span class="text-weight-bolder text-h6 q-mr-xs">{{ item.hasil }}</span>
                <q-badge
                  :color="item.flag === 'H' || item.flag === 'HH' ? 'negative' : 'primary'"
                  class="text-weight-bold text-white q-px-xs"
                >
                  {{ item.flag }}
                </q-badge>
              </td>
              <td class="text-center f-11 text-grey-8">
                <div>{{ item.nilaiNormal || '-' }}</div>
                <div class="text-caption text-grey-6">{{ item.satuan }}</div>
              </td>
              <td class="f-11 text-grey-9">
                <div>{{ item.waktuHasil || '-' }}</div>
                <div class="text-caption text-negative text-italic" v-if="item.timeAgo">
                  {{ item.timeAgo }}
                </div>
              </td>
            </tr>
          </tbody>
        </q-markup-table>

        <!-- KOTAK INSTRUKSI PERAWAT -->
        <div class="bg-blue-1 border-blue q-pa-sm rounded-borders">
          <div class="row items-center q-gutter-x-sm">
            <q-icon name="info" color="primary" size="20px" />
            <div class="text-caption text-primary-10 f-11 col">
              <strong>Tindakan Keperawatan:</strong> Klik tombol <strong>"Konsul Spesialis Sekarang"</strong> untuk langsung membuat permintaan advis konsul ke DPJP / Dokter Spesialis dan mendokumentasikan instruksi medis.
            </div>
          </div>
        </div>
      </q-card-section>

      <q-separator />

      <!-- FOOTER ACTIONS -->
      <q-card-actions align="between" class="q-pa-md bg-grey-1">
        <q-btn
          flat
          dense
          color="grey-8"
          label="Tutup Peringatan"
          no-caps
          @click="$emit('update:modelValue', false)"
        />

        <div class="row items-center q-gutter-x-sm">
          <q-btn
            outline
            color="primary"
            icon="biotech"
            label="Lihat di Penunjang Lab"
            no-caps
            dense
            class="q-px-sm"
            @click="onBukaPenunjang"
          />
          <q-btn
            unelevated
            push
            color="negative"
            icon="textsms"
            label="Konsul Spesialis Sekarang"
            no-caps
            class="q-px-md text-weight-bold"
            @click="onBukaKonsul"
          />
        </div>
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  pasien: {
    type: Object,
    default: null
  },
  criticalItems: {
    type: Array,
    default: () => []
  },
  timeInfo: {
    type: Object,
    default: () => ({
      minutes: 0,
      hours: 0,
      text: '-',
      isOverdue: false,
      remaining: 0,
      latestTime: '-'
    })
  }
})

const emit = defineEmits(['update:modelValue', 'buka-konsul', 'buka-penunjang'])

const isOverdue = computed(() => Boolean(props.timeInfo?.isOverdue))
const timeElapsedText = computed(() => props.timeInfo?.text || '-')
const latestTimeFormatted = computed(() => props.timeInfo?.latestTime || '-')
const remainingMinutes = computed(() => props.timeInfo?.remaining || 0)

function onBukaKonsul() {
  emit('update:modelValue', false)
  emit('buka-konsul')
}

function onBukaPenunjang() {
  emit('update:modelValue', false)
  emit('buka-penunjang')
}
</script>

<style scoped>
.border-red {
  border: 1.5px solid #C10015;
}
.border-amber {
  border: 1.5px solid #F2C037;
}
.border-blue {
  border: 1px solid #1976D2;
}
</style>