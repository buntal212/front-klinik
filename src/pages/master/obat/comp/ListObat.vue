<template>
  <q-card flat bordered class="medis-list-card">
    <q-banner v-if="error" class="unik-alert-error q-ma-md" rounded>
      <template #avatar><q-icon name="error_outline" color="negative" /></template>
      {{ error }}
      <template #action>
        <q-btn flat no-caps color="negative" label="Coba Lagi" @click="$emit('retry')" />
      </template>
    </q-banner>

    <div v-if="isLoading && items.length === 0" class="medis-state">
      <q-spinner color="primary" size="38px" />
      <p>Memuat daftar obat...</p>
    </div>

    <div v-else-if="!isLoading && !error && items.length === 0" class="medis-state">
      <q-icon name="medication" size="46px" color="unik-text-faint" />
      <h3>Data obat tidak ditemukan</h3>
      <p>
        {{
          hasActiveFilters
            ? 'Tidak ada obat yang cocok dengan pencarian atau filter yang dipilih.'
            : 'Belum ada data obat tersimpan di sistem.'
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
          label="Tambah Obat"
          @click="$emit('create')"
        />
      </div>
    </div>

    <template v-else>
      <div class="medis-table-header">
        <div>Kode KFA</div>
        <div>Nama Obat</div>
        <div>Jenis</div>
        <div>Harga</div>
        <div class="text-center">Status</div>
        <div class="text-right">Aksi</div>
      </div>

      <q-infinite-scroll
        :offset="140"
        :disable="!hasMore || isLoading || isLoadingMore"
        @load="onInfiniteLoad"
      >
        <div class="medis-rows">
          <div v-for="item in items" :key="item.id" class="medis-row">
            <div class="medis-cell medis-cell--code">
              <span class="medis-code-badge">{{ item.kode_kfa }}</span>
            </div>

            <div class="medis-cell medis-cell--name">
              <div class="medis-name">{{ item.nama_obat }}</div>
              <div v-if="item.bentuk_sediaan || item.kekuatan || item.satuan" class="medis-subname">
                {{ [item.bentuk_sediaan, item.kekuatan, item.satuan].filter(Boolean).join(' · ') }}
              </div>
            </div>

            <div class="medis-cell">
              <span class="medis-mobile-label">Jenis: </span>
              <span class="medis-meta-value">{{ item.jenis }}</span>
            </div>

            <div class="medis-cell">
              <span class="medis-mobile-label">Harga: </span>
              <span class="medis-meta-value">{{ formatRupiah(item.harga) }}</span>
            </div>

            <div class="medis-cell medis-cell--status">
              <q-badge
                rounded
                :color="item.is_active ? 'positive' : 'grey-6'"
                :label="item.is_active ? 'Aktif' : 'Nonaktif'"
              />
            </div>

            <div class="medis-cell medis-cell--actions">
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                icon="edit"
                label="Ubah"
                @click="$emit('edit', item)"
              />
              <q-btn
                flat
                dense
                no-caps
                :color="item.is_active ? 'warning' : 'positive'"
                :icon="item.is_active ? 'block' : 'check_circle'"
                :label="item.is_active ? 'Nonaktifkan' : 'Aktifkan'"
                @click="$emit('toggle-status', item)"
              />
            </div>
          </div>
        </div>

        <template #loading>
          <div class="row justify-center q-py-md">
            <q-spinner-dots color="primary" size="30px" />
          </div>
        </template>
      </q-infinite-scroll>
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

function onInfiniteLoad(_index, done) {
  emit('load-more', done)
}

function formatRupiah(val) {
  if (val === null || val === undefined || val === '') return '-'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(val))
}
</script>

<style scoped lang="scss">
.medis-list-card {
  border-radius: 14px;
  border-color: var(--unik-border);
  background: var(--unik-surface);
  overflow: hidden;
}

.medis-state {
  padding: 56px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;

  h3 {
    margin: 4px 0 0;
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--unik-navy);
  }

  p {
    margin: 0 0 8px;
    color: var(--unik-text-muted);
    max-width: 420px;
  }
}

.medis-table-header,
.medis-row {
  display: grid;
  grid-template-columns: 140px minmax(220px, 2fr) 110px 130px 110px 180px;
  gap: 12px;
  align-items: center;
  padding: 12px 18px;
}

.medis-table-header {
  background: var(--unik-surface-soft);
  border-bottom: 1px solid var(--unik-border);
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--unik-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.medis-row {
  border-bottom: 1px solid var(--unik-border);

  &:last-child {
    border-bottom: none;
  }
}

.medis-code-badge {
  display: inline-block;
  padding: 4px 9px;
  border-radius: 8px;
  background: var(--unik-action-soft);
  color: var(--unik-action);
  font-weight: 700;
  font-size: 0.82rem;
}

.medis-name {
  font-weight: 700;
  color: var(--unik-navy);
}

.medis-subname {
  font-size: 0.8rem;
  color: var(--unik-text-muted);
}

.medis-meta-value {
  font-size: 0.86rem;
  color: var(--unik-text);
}

.medis-cell--status {
  display: flex;
  justify-content: center;
}

.medis-cell--actions {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
}

.medis-mobile-label {
  display: none;
  font-weight: 600;
  color: var(--unik-text-muted);
}

@media (max-width: 959px) {
  .medis-table-header {
    display: none;
  }

  .medis-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 14px 16px;
  }

  .medis-cell--status,
  .medis-cell--actions {
    justify-content: flex-start;
  }

  .medis-mobile-label {
    display: inline;
  }
}
</style>
