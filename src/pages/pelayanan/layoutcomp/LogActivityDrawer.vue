<template>
  <q-card class="q-pa-md">
    <q-card-title>Log Aktivitas</q-card-title>

    <q-divider />

    <q-card-section>
      <q-table
        :columns="logColumns"
        :data="logData"
        :loading="isLoading"
        :pagination="pagination"
        :rows="10"
        title-style="font-weight-bold"
        bottom
        :horizontal-scroll
      >
        <template #row-key="props">
          <td>{{ props.item.tanggal }}</td>
        </template>
        <template #row-type="props">
          <td>{{ props.item.jenis }}</td>
        </template>
        <template #row-desc="props">
          <td>{{ props.item.deskripsi }}</td>
        </template>
      </q-table>
    </q-card-section>

    <q-card-actions>
      <q-btn flat color="primary" @click="dialogLog = false">
        Tutup
      </q-btn>
    </q-card-actions>
  </q-card>
</template>

<script setup>
import { computed, ref } from 'vue'

const dialogLog = ref(false)

// Sample log data - in production this would come from API
const logData = ref([
  { tanggal: '20-12-2026', jenis: 'Pengobatan', deskripsi: 'Pemeriksaan umum' },
  { tanggal: '19-12-2026', jenis: 'Laboratorium', deskripsi: 'Pemeriksaan darah' },
  { tanggal: '18-12-2026', jenis: 'Rekam Medis', deskripsi: 'Catatan kunjungan' }
])

const logColumns = ref([
  { label: 'Tanggal', field: 'tanggal', align: 'left' },
  { label: 'Jenis', field: 'jenis', align: 'left' },
  { label: 'Deskripsi', field: 'deskripsi', align: 'left' }
])

const pagination = ref({
  page: 1,
  perPage: 10,
  pages: 1
})

const isLoading = computed(() => !logData.value.length)
</script>

<style scoped>
</style>