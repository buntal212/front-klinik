<template>
  <q-card flat bordered class="poli-list-card">
    <q-banner v-if="error" class="unik-alert-error q-ma-md" rounded>
      <template #avatar><q-icon name="error_outline" color="negative" /></template>
      {{ error }}
      <template #action>
        <q-btn flat no-caps color="negative" label="Coba Lagi" @click="$emit('retry')" />
      </template>
    </q-banner>

    <div v-if="isLoading && items.length === 0" class="poli-state">
      <q-spinner color="primary" size="38px" />
      <p>Memuat daftar poli...</p>
    </div>

    <div v-else-if="!isLoading && !error && items.length === 0" class="poli-state">
      <q-icon name="local_hospital" size="46px" color="unik-text-faint" />
      <h3>Data poli tidak ditemukan</h3>
      <p>
        {{
          hasActiveFilters
            ? 'Tidak ada poli yang cocok dengan pencarian atau filter yang dipilih.'
            : 'Belum ada data poli tersimpan di sistem.'
        }}
      </p>
      <div class="row q-gutter-sm">
        <q-btn
          v-if="hasActiveFilters"
          flat
          no-caps
          color="primary"
          label="Reset Filter"
          @click="$emit('reset-filters')"
        />
        <q-btn
          v-else
          color="primary"
          unelevated
          no-caps
          icon="add"
          label="Tambah Poli"
          @click="$emit('create')"
        />
      </div>
    </div>

    <template v-else>
      <div class="poli-table-header">
        <div>Kode Poli</div>
        <div>Nama Poli</div>
        <div>Kode BPJS</div>
        <div>Kode SATUSEHAT</div>
        <div class="text-center">Status</div>
        <div class="text-right">Aksi</div>
      </div>

      <q-infinite-scroll
        :offset="140"
        :disable="!hasMore || isLoading || isLoadingMore"
        @load="onInfiniteLoad"
      >
        <div class="poli-rows">
          <div v-for="poli in items" :key="poli.id" class="poli-row">
            <div class="poli-cell poli-cell--code">
              <span class="poli-code-badge">{{ poli.kode_poli }}</span>
            </div>

            <div class="poli-cell poli-cell--name">
              <div class="poli-name">{{ poli.nama_poli }}</div>
              <div v-if="poli.deskripsi" class="poli-description">{{ poli.deskripsi }}</div>
            </div>

            <div class="poli-cell">
              <span class="poli-mobile-label">Kode BPJS: </span>
              <span :class="poli.kode_bpjs ? 'poli-meta-value' : 'text-unik-text-faint'">
                {{ poli.kode_bpjs || '-' }}
              </span>
            </div>

            <div class="poli-cell">
              <span class="poli-mobile-label">Kode SATUSEHAT: </span>
              <span
                class="poli-satusehat"
                :class="poli.kode_satu_sehat ? 'poli-meta-value' : 'text-unik-text-faint'"
              >
                {{ poli.kode_satu_sehat || '-' }}
              </span>
            </div>

            <div class="poli-cell poli-cell--status">
              <q-badge
                :color="poli.is_active ? 'positive' : 'unik-text-muted'"
                class="q-px-sm q-py-xs"
              >
                {{ poli.is_active ? 'Aktif' : 'Nonaktif' }}
              </q-badge>
            </div>

            <div class="poli-cell poli-cell--actions">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="edit"
                aria-label="Ubah poli"
                @click="$emit('edit', poli)"
              >
                <q-tooltip>Ubah</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                :color="poli.is_active ? 'warning' : 'positive'"
                :icon="poli.is_active ? 'block' : 'check_circle'"
                :aria-label="poli.is_active ? 'Nonaktifkan poli' : 'Aktifkan poli'"
                @click="$emit('toggle-status', poli)"
              >
                <q-tooltip>{{ poli.is_active ? 'Nonaktifkan' : 'Aktifkan' }}</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>

        <template #loading>
          <div class="row justify-center q-pa-md">
            <q-spinner-dots color="primary" size="32px" />
          </div>
        </template>
      </q-infinite-scroll>

      <div v-if="hasMore && !isLoadingMore" class="poli-load-more">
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
  isLoading: { type: Boolean, default: false },
  isLoadingMore: { type: Boolean, default: false },
  hasMore: { type: Boolean, default: false },
  error: { type: String, default: null },
  hasActiveFilters: { type: Boolean, default: false },
})

const emit = defineEmits(['load-more', 'retry', 'reset-filters', 'create', 'edit', 'toggle-status'])

async function onInfiniteLoad(index, done) {
  await emit('load-more', done)
}
</script>

<style scoped lang="scss">
.poli-list-card {
  border-color: var(--unik-border);
  border-radius: 14px;
  background: var(--unik-surface);
  overflow: hidden;
}

.poli-state {
  display: grid;
  min-height: 260px;
  place-content: center;
  justify-items: center;
  padding: 32px 20px;
  text-align: center;
  color: var(--unik-text-muted);
  gap: 8px;
}

.poli-state h3 {
  margin: 6px 0 0;
  color: var(--unik-text);
  font-size: 1.08rem;
  font-weight: 700;
}

.poli-state p {
  margin: 0 0 10px;
  max-width: 420px;
  font-size: 0.9rem;
}

.poli-table-header {
  display: grid;
  grid-template-columns: 0.9fr 2fr 1fr 1.5fr 0.7fr 0.7fr;
  gap: 14px;
  padding: 13px 20px;
  border-bottom: 1px solid var(--unik-border);
  background: var(--unik-surface-alt);
  color: var(--unik-text-soft);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.poli-row {
  display: grid;
  grid-template-columns: 0.9fr 2fr 1fr 1.5fr 0.7fr 0.7fr;
  gap: 14px;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid var(--unik-divider);
  transition: background 0.15s ease;
}

.poli-row:hover {
  background: var(--unik-surface-hover);
}

.poli-cell {
  min-width: 0;
}

.poli-code-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--unik-action-soft);
  color: var(--unik-action);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.poli-name {
  color: var(--unik-text);
  font-weight: 700;
  font-size: 0.95rem;
}

.poli-description {
  margin-top: 2px;
  color: var(--unik-text-muted);
  font-size: 0.8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.poli-mobile-label {
  display: none;
  color: var(--unik-text-muted);
  font-size: 0.8rem;
  font-weight: 600;
}

.poli-meta-value {
  color: var(--unik-text-soft);
  font-size: 0.86rem;
  font-weight: 600;
}

.poli-satusehat {
  word-break: break-word;
}

.poli-cell--status {
  display: flex;
  justify-content: center;
}

.poli-cell--actions {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
}

.poli-load-more {
  display: flex;
  justify-content: center;
  padding: 12px;
}

@media (max-width: 960px) {
  .poli-table-header {
    display: none;
  }

  .poli-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 16px;
  }

  .poli-mobile-label {
    display: inline;
  }

  .poli-cell--status,
  .poli-cell--actions {
    justify-content: flex-start;
  }
}
</style>
