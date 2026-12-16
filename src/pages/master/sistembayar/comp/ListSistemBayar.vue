<template>
  <q-card flat bordered class="sb-list-card">
    <q-banner v-if="error" class="unik-alert-error q-ma-md" rounded>
      <template #avatar><q-icon name="error_outline" color="negative" /></template>
      {{ error }}
      <template #action>
        <q-btn flat no-caps color="negative" label="Coba Lagi" @click="$emit('retry')" />
      </template>
    </q-banner>

    <div v-if="isLoading && items.length === 0" class="sb-state">
      <q-spinner color="primary" size="38px" />
      <p>Memuat daftar sistem bayar...</p>
    </div>

    <div v-else-if="!isLoading && !error && items.length === 0" class="sb-state">
      <q-icon name="payments" size="46px" color="unik-text-faint" />
      <h3>Data sistem bayar tidak ditemukan</h3>
      <p>
        {{
          hasActiveFilters
            ? 'Tidak ada sistem bayar yang cocok dengan pencarian atau filter yang dipilih.'
            : 'Belum ada data sistem bayar tersimpan di sistem.'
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
          label="Tambah Sistem Bayar"
          @click="$emit('create')"
        />
      </div>
    </div>

    <template v-else>
      <div class="sb-table-header">
        <div>Kode Sistem Bayar</div>
        <div>Nama Sistem Bayar</div>
        <div>Jenis</div>
        <div>Kode BPJS</div>
        <div class="text-center">Status</div>
        <div class="text-right">Aksi</div>
      </div>

      <q-infinite-scroll
        :offset="140"
        :disable="!hasMore || isLoading || isLoadingMore"
        @load="onInfiniteLoad"
      >
        <div class="sb-rows">
          <div v-for="item in items" :key="item.id" class="sb-row">
            <div class="sb-cell sb-cell--code">
              <span class="sb-code-badge">{{ item.kode_sistem_bayar }}</span>
            </div>

            <div class="sb-cell sb-cell--name">
              <div class="sb-name">{{ item.nama_sistem_bayar }}</div>
              <div v-if="item.deskripsi" class="sb-description">{{ item.deskripsi }}</div>
            </div>

            <div class="sb-cell">
              <span class="sb-mobile-label">Jenis: </span>
              <q-badge
                :color="jenisBadge(item.jenis).bg"
                :text-color="jenisBadge(item.jenis).text"
                class="q-px-sm q-py-xs text-weight-medium"
              >
                {{ item.jenis }}
              </q-badge>
            </div>

            <div class="sb-cell">
              <span class="sb-mobile-label">Kode BPJS: </span>
              <span :class="item.kode_bpjs ? 'sb-meta-value' : 'text-unik-text-faint'">
                {{ item.kode_bpjs || '-' }}
              </span>
            </div>

            <div class="sb-cell sb-cell--status">
              <q-badge
                :color="item.is_active ? 'positive' : 'unik-text-muted'"
                class="q-px-sm q-py-xs"
              >
                {{ item.is_active ? 'Aktif' : 'Nonaktif' }}
              </q-badge>
            </div>

            <div class="sb-cell sb-cell--actions">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="edit"
                aria-label="Ubah sistem bayar"
                @click="$emit('edit', item)"
              >
                <q-tooltip>Ubah</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                :color="item.is_active ? 'warning' : 'positive'"
                :icon="item.is_active ? 'block' : 'check_circle'"
                :aria-label="item.is_active ? 'Nonaktifkan sistem bayar' : 'Aktifkan sistem bayar'"
                @click="$emit('toggle-status', item)"
              >
                <q-tooltip>{{ item.is_active ? 'Nonaktifkan' : 'Aktifkan' }}</q-tooltip>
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

      <div v-if="hasMore && !isLoadingMore" class="sb-load-more">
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

const jenisBadgeMap = {
  Mandiri: { bg: 'unik-action-soft', text: 'primary' },
  Jaminan: { bg: 'unik-positive-soft', text: 'unik-positive-strong' },
  Asuransi: { bg: 'unik-accent-purple-soft', text: 'unik-accent-purple-strong' },
  Perusahaan: { bg: 'unik-warning-soft', text: 'unik-warning-strong' },
  Gratis: { bg: 'unik-info-soft', text: 'unik-info-strong' },
}

function jenisBadge(jenis) {
  return jenisBadgeMap[jenis] ?? { bg: 'unik-neutral-soft', text: 'unik-text-soft' }
}

async function onInfiniteLoad(index, done) {
  await emit('load-more', done)
}
</script>

<style scoped lang="scss">
.sb-list-card {
  border-color: var(--unik-border);
  border-radius: 14px;
  background: var(--unik-surface);
  overflow: hidden;
}

.sb-state {
  display: grid;
  min-height: 260px;
  place-content: center;
  justify-items: center;
  padding: 32px 20px;
  text-align: center;
  color: var(--unik-text-muted);
  gap: 8px;
}

.sb-state h3 {
  margin: 6px 0 0;
  color: var(--unik-text);
  font-size: 1.08rem;
  font-weight: 700;
}

.sb-state p {
  margin: 0 0 10px;
  max-width: 420px;
  font-size: 0.9rem;
}

.sb-table-header {
  display: grid;
  grid-template-columns: 1.1fr 2fr 1fr 1fr 0.7fr 0.7fr;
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

.sb-row {
  display: grid;
  grid-template-columns: 1.1fr 2fr 1fr 1fr 0.7fr 0.7fr;
  gap: 14px;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid var(--unik-divider);
  transition: background 0.15s ease;
}

.sb-row:hover {
  background: var(--unik-surface-hover);
}

.sb-cell {
  min-width: 0;
}

.sb-code-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--unik-action-soft);
  color: var(--unik-action);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.sb-name {
  color: var(--unik-text);
  font-weight: 700;
  font-size: 0.95rem;
}

.sb-description {
  margin-top: 2px;
  color: var(--unik-text-muted);
  font-size: 0.8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-mobile-label {
  display: none;
  color: var(--unik-text-muted);
  font-size: 0.8rem;
  font-weight: 600;
}

.sb-meta-value {
  color: var(--unik-text-soft);
  font-size: 0.86rem;
  font-weight: 600;
}

.sb-cell--status {
  display: flex;
  justify-content: center;
}

.sb-cell--actions {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
}

.sb-load-more {
  display: flex;
  justify-content: center;
  padding: 12px;
}

@media (max-width: 960px) {
  .sb-table-header {
    display: none;
  }

  .sb-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 16px;
  }

  .sb-mobile-label {
    display: inline;
  }

  .sb-cell--status,
  .sb-cell--actions {
    justify-content: flex-start;
  }
}
</style>
