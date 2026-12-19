<template>
  <WilayahListCard
    :items="items"
    :total="total"
    level-label="provinsi"
    :headers="headers"
    grid-columns="0.7fr 2fr 0.8fr"
    :is-loading="isLoading"
    :is-loading-more="isLoadingMore"
    :has-more="hasMore"
    :error="error"
    :has-active-filters="hasActiveFilters"
    selectable
    @load-more="$emit('load-more', $event)"
    @retry="$emit('retry')"
    @reset-filters="$emit('reset-filters')"
    @select="$emit('select', $event)"
  >
    <template #row="{ item }">
      <div>
        <span class="wilayah-code-badge">{{ item.kode }}</span>
      </div>
      <div class="wilayah-name">{{ item.nama }}</div>
      <div class="text-right">
        <q-btn
          flat
          dense
          no-caps
          color="primary"
          icon-right="chevron_right"
          label="Kabupaten/Kota"
          @click.stop="$emit('select', item)"
        />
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

defineEmits(['load-more', 'retry', 'reset-filters', 'select'])

const headers = [
  { label: 'Kode' },
  { label: 'Nama Provinsi' },
  { label: 'Telusuri', alignClass: 'text-right' },
]
</script>
