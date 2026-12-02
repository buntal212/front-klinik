<template>
  <q-card flat bordered class="wilayah-list-card">
    <div class="wilayah-list-meta">
      <span>
        Menampilkan <strong>{{ items.length }}</strong> dari <strong>{{ total }}</strong>
        {{ levelLabel }}
      </span>
      <span v-if="hasActiveFilters" class="text-primary text-weight-medium">Filter aktif</span>
    </div>

    <q-separator />

    <q-banner v-if="error" class="bg-red-1 text-negative q-ma-md" rounded>
      <template #avatar><q-icon name="error_outline" color="negative" /></template>
      {{ error }}
      <template #action>
        <q-btn flat no-caps color="negative" label="Coba Lagi" @click="$emit('retry')" />
      </template>
    </q-banner>

    <div v-if="isLoading && items.length === 0" class="wilayah-state">
      <q-spinner color="primary" size="38px" />
      <p>Memuat data {{ levelLabel }}...</p>
    </div>

    <div v-else-if="!isLoading && !error && items.length === 0" class="wilayah-state">
      <q-icon name="map" size="46px" color="grey-5" />
      <h3>Data {{ levelLabel }} tidak ditemukan</h3>
      <p>
        {{
          hasActiveFilters
            ? `Tidak ada ${levelLabel} yang cocok dengan pencarian atau filter wilayah.`
            : `Belum ada data ${levelLabel} tersimpan.`
        }}
      </p>
      <q-btn
        v-if="hasActiveFilters"
        flat
        no-caps
        color="primary"
        label="Reset Filter"
        @click="$emit('reset-filters')"
      />
    </div>

    <template v-else>
      <div class="wilayah-table-header" :style="{ '--grid-cols': gridColumns }">
        <div v-for="col in headers" :key="col.label" :class="col.alignClass">
          {{ col.label }}
        </div>
      </div>

      <q-infinite-scroll
        :offset="140"
        :disable="!hasMore || isLoading || isLoadingMore"
        @load="onInfiniteLoad"
      >
        <div class="wilayah-rows">
          <div
            v-for="item in items"
            :key="item.kode"
            class="wilayah-row"
            :class="{ 'wilayah-row--clickable': selectable }"
            :style="{ '--grid-cols': gridColumns }"
            @click="selectable ? $emit('select', item) : undefined"
          >
            <slot name="row" :item="item" />
          </div>
        </div>

        <template #loading>
          <div class="row justify-center q-pa-md">
            <q-spinner-dots color="primary" size="32px" />
          </div>
        </template>
      </q-infinite-scroll>

      <div v-if="hasMore && !isLoadingMore" class="wilayah-load-more">
        <q-btn
          flat
          no-caps
          color="primary"
          label="Muat data berikutnya"
          :loading="isLoading"
          @click="$emit('load-more')"
        />
      </div>
    </template>
  </q-card>
</template>

<script setup>
defineProps({
  items: { type: Array, default: () => [] },
  total: { type: Number, default: 0 },
  levelLabel: { type: String, required: true },
  headers: { type: Array, required: true },
  gridColumns: { type: String, required: true },
  isLoading: { type: Boolean, default: false },
  isLoadingMore: { type: Boolean, default: false },
  hasMore: { type: Boolean, default: false },
  error: { type: String, default: null },
  hasActiveFilters: { type: Boolean, default: false },
  selectable: { type: Boolean, default: false },
})

const emit = defineEmits(['load-more', 'retry', 'reset-filters', 'select'])

async function onInfiniteLoad(index, done) {
  await emit('load-more', done)
}
</script>

<style scoped lang="scss">
.wilayah-list-card {
  border-color: #dce6f0;
  border-radius: 14px;
  background: #fff;
  overflow: hidden;
}

.wilayah-list-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 20px;
  color: #52657a;
  font-size: 0.84rem;
}

.wilayah-state {
  display: grid;
  min-height: 240px;
  place-content: center;
  justify-items: center;
  padding: 32px 20px;
  text-align: center;
  color: #64748b;
  gap: 8px;
}

.wilayah-state h3 {
  margin: 6px 0 0;
  color: #102a43;
  font-size: 1.08rem;
  font-weight: 700;
}

.wilayah-state p {
  margin: 0 0 8px;
  max-width: 420px;
  font-size: 0.9rem;
}

.wilayah-table-header {
  display: grid;
  grid-template-columns: var(--grid-cols);
  gap: 14px;
  padding: 13px 20px;
  border-bottom: 1px solid #e4ebf2;
  background: #f8fafc;
  color: #52657a;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.wilayah-row {
  display: grid;
  grid-template-columns: var(--grid-cols);
  gap: 14px;
  align-items: center;
  padding: 13px 20px;
  border-bottom: 1px solid #eef2f6;
  transition: background 0.15s ease;
}

.wilayah-row:hover {
  background: #f8fbff;
}

.wilayah-row--clickable {
  cursor: pointer;
}

.wilayah-load-more {
  display: flex;
  justify-content: center;
  padding: 12px;
}

:deep(.wilayah-code-badge) {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 8px;
  background: #eaf3fc;
  color: #195eaa;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

:deep(.wilayah-name) {
  color: #102a43;
  font-weight: 700;
  font-size: 0.94rem;
}

:deep(.wilayah-parent) {
  color: #486581;
  font-size: 0.86rem;
}

:deep(.wilayah-mobile-label) {
  display: none;
  color: #64748b;
  font-size: 0.8rem;
  font-weight: 600;
}

@media (max-width: 960px) {
  .wilayah-table-header {
    display: none;
  }

  .wilayah-row {
    grid-template-columns: 1fr;
    gap: 6px;
    padding: 15px 16px;
  }

  :deep(.wilayah-mobile-label) {
    display: inline;
  }
}
</style>
