<template>
  <q-card flat bordered class="sb-list-card">
    <q-banner v-if="error" class="bg-red-1 text-negative q-ma-md" rounded>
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
      <q-icon name="payments" size="46px" color="grey-5" />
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
              <span :class="item.kode_bpjs ? 'sb-meta-value' : 'text-grey-5'">
                {{ item.kode_bpjs || '-' }}
              </span>
            </div>

            <div class="sb-cell sb-cell--status">
              <q-badge :color="item.is_active ? 'positive' : 'grey-6'" class="q-px-sm q-py-xs">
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
  Mandiri: { bg: 'blue-1', text: 'primary' },
  Jaminan: { bg: 'teal-1', text: 'teal-9' },
  Asuransi: { bg: 'purple-1', text: 'purple-9' },
  Perusahaan: { bg: 'amber-1', text: 'amber-10' },
  Gratis: { bg: 'green-1', text: 'green-9' },
}

function jenisBadge(jenis) {
  return jenisBadgeMap[jenis] ?? { bg: 'grey-2', text: 'grey-9' }
}

async function onInfiniteLoad(index, done) {
  await emit('load-more', done)
}
</script>

<style scoped lang="scss">
.sb-list-card {
  border-color: #dce6f0;
  border-radius: 14px;
  background: #fff;
  overflow: hidden;
}

.sb-state {
  display: grid;
  min-height: 260px;
  place-content: center;
  justify-items: center;
  padding: 32px 20px;
  text-align: center;
  color: #64748b;
  gap: 8px;
}

.sb-state h3 {
  margin: 6px 0 0;
  color: #102a43;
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
  border-bottom: 1px solid #e4ebf2;
  background: #f8fafc;
  color: #52657a;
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
  border-bottom: 1px solid #eef2f6;
  transition: background 0.15s ease;
}

.sb-row:hover {
  background: #f8fbff;
}

.sb-cell {
  min-width: 0;
}

.sb-code-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 8px;
  background: #eaf3fc;
  color: #195eaa;
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.sb-name {
  color: #102a43;
  font-weight: 700;
  font-size: 0.95rem;
}

.sb-description {
  margin-top: 2px;
  color: #64748b;
  font-size: 0.8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sb-mobile-label {
  display: none;
  color: #64748b;
  font-size: 0.8rem;
  font-weight: 600;
}

.sb-meta-value {
  color: #334e68;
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
