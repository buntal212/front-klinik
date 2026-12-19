<template>
  <WilayahListCard
    :items="items"
    :total="total"
    level-label="desa/kelurahan"
    :headers="headers"
    grid-columns="1.1fr 1.6fr 1.8fr"
    :is-loading="isLoading"
    :is-loading-more="isLoadingMore"
    :has-more="hasMore"
    :error="error"
    :has-active-filters="hasActiveFilters"
    @load-more="$emit('load-more', $event)"
    @retry="$emit('retry')"
    @reset-filters="$emit('reset-filters')"
  >
    <template #row="{ item }">
      <div>
        <span class="wilayah-code-badge">{{ item.kode }}</span>
      </div>
      <div class="wilayah-name">{{ item.nama }}</div>
      <div class="wilayah-parent">
        <span class="wilayah-mobile-label">Wilayah Induk: </span>
        <span>{{ item.kecamatan?.nama || item.kecamatan_kode }}</span>
        <span v-if="item.kecamatan?.kabupaten?.nama" class="text-unik-text-muted">
          • {{ item.kecamatan.kabupaten.nama }}
        </span>
      </div>
    </template>
  </WilayahListCard>
</template>

<script setup>
import { defineAsyncComponent } from 'vue'

const WilayahListCard = defineAsyncComponent(() => import('./WilayahListCard.vue'))

defineProps({
  items: { type: Array, default: () => [] },
  total: { type: Number, default: 0 },
  isLoading: { type: Boolean, default: false },
  isLoadingMore: { type: Boolean, default: false },
  hasMore: { type: Boolean, default: false },
  error: { type: String, default: null },
  hasActiveFilters: { type: Boolean, default: false },
})

defineEmits(['load-more', 'retry', 'reset-filters'])

const headers = [
  { label: 'Kode' },
  { label: 'Nama Desa/Kelurahan' },
  { label: 'Kecamatan & Kabupaten/Kota' },
]
</script>
