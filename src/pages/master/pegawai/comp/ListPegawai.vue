<template>
  <q-card flat bordered class="pegawai-list-card">
    <q-banner v-if="error" class="unik-alert-error q-ma-md" rounded>
      <template #avatar><q-icon name="error_outline" color="negative" /></template>
      {{ error }}
      <template #action>
        <q-btn flat no-caps color="negative" label="Coba Lagi" @click="$emit('retry')" />
      </template>
    </q-banner>

    <div v-if="isLoading && items.length === 0" class="pegawai-state">
      <q-spinner color="primary" size="38px" />
      <p>Memuat daftar pegawai...</p>
    </div>

    <div v-else-if="!isLoading && !error && items.length === 0" class="pegawai-state">
      <q-icon name="person_search" size="46px" color="unik-text-faint" />
      <h3>Data pegawai tidak ditemukan</h3>
      <p>
        {{
          hasActiveFilters
            ? 'Tidak ada pegawai yang cocok dengan pencarian atau filter yang dipilih.'
            : 'Belum ada data pegawai tersimpan di sistem.'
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
          label="Tambah Pegawai"
          @click="$emit('create')"
        />
      </div>
    </div>

    <template v-else>
      <div class="pegawai-table-header">
        <div>Pegawai</div>
        <div>Profesi &amp; Jabatan</div>
        <div>Unit Kerja &amp; Status</div>
        <div class="text-center">Status</div>
        <div class="text-right">Aksi</div>
      </div>

      <q-infinite-scroll
        :offset="140"
        :disable="!hasMore || isLoading || isLoadingMore"
        @load="onInfiniteLoad"
      >
        <div class="pegawai-rows">
          <div v-for="pegawai in items" :key="pegawai.id" class="pegawai-row">
            <div class="pegawai-cell pegawai-cell--identity">
              <q-avatar
                size="46px"
                color="unik-action-soft"
                text-color="primary"
                class="pegawai-avatar"
              >
                <img
                  v-if="pegawai.has_foto && photoUrls[pegawai.id]"
                  :src="photoUrls[pegawai.id]"
                  :alt="pegawai.nama_lengkap || pegawai.nama"
                />
                <span v-else class="text-weight-bold">{{ initials(pegawai.nama) }}</span>
              </q-avatar>
              <div class="pegawai-identity-copy">
                <div class="pegawai-name" @click="$emit('detail', pegawai)">
                  {{ pegawai.nama_lengkap || pegawai.nama }}
                </div>
                <div class="pegawai-meta">
                  <span class="pegawai-code">{{ pegawai.kode_pegawai }}</span>
                  <span v-if="pegawai.nip">• NIP: {{ pegawai.nip }}</span>
                </div>
              </div>
            </div>

            <div class="pegawai-cell">
              <div class="pegawai-chips">
                <q-chip
                  v-for="item in pegawai.profesi"
                  :key="`p-${item.id}`"
                  dense
                  color="unik-positive-soft"
                  text-color="unik-positive-strong"
                  size="sm"
                >
                  {{ item.nama }}
                </q-chip>
                <q-chip
                  v-for="item in pegawai.jabatan"
                  :key="`j-${item.id}`"
                  dense
                  color="unik-action-soft"
                  text-color="primary"
                  size="sm"
                >
                  {{ item.nama }}
                </q-chip>
                <span
                  v-if="!pegawai.profesi?.length && !pegawai.jabatan?.length"
                  class="text-caption text-unik-text-muted"
                >
                  Belum diatur
                </span>
              </div>
            </div>

            <div class="pegawai-cell">
              <div class="pegawai-chips">
                <q-chip
                  v-for="unit in pegawai.unit_kerja"
                  :key="`u-${unit.id}`"
                  dense
                  color="unik-neutral-soft"
                  text-color="unik-text-soft"
                  size="sm"
                >
                  {{ unit.nama }}
                </q-chip>
              </div>
              <div class="text-caption text-unik-text-muted q-mt-xs">
                <span>{{
                  pegawai.status_kepegawaian?.nama || 'Status kepegawaian belum diisi'
                }}</span>
                <span> • {{ pegawai.dokumen_count ?? 0 }} dokumen</span>
              </div>
            </div>

            <div class="pegawai-cell pegawai-cell--status">
              <q-badge
                :color="pegawai.is_active ? 'positive' : 'unik-text-muted'"
                class="q-px-sm q-py-xs"
              >
                {{ pegawai.is_active ? 'Aktif' : 'Nonaktif' }}
              </q-badge>
            </div>

            <div class="pegawai-cell pegawai-cell--actions">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="visibility"
                aria-label="Detail pegawai"
                @click="$emit('detail', pegawai)"
              >
                <q-tooltip>Detail</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="edit"
                aria-label="Ubah pegawai"
                @click="$emit('edit', pegawai)"
              >
                <q-tooltip>Ubah</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                :color="pegawai.is_active ? 'negative' : 'positive'"
                :icon="pegawai.is_active ? 'person_off' : 'person_add_alt_1'"
                :aria-label="pegawai.is_active ? 'Nonaktifkan pegawai' : 'Aktifkan pegawai'"
                @click="$emit('toggle-status', pegawai)"
              >
                <q-tooltip>{{ pegawai.is_active ? 'Nonaktifkan' : 'Aktifkan' }}</q-tooltip>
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

      <div v-if="hasMore && !isLoadingMore" class="pegawai-load-more">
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
import { watch } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  isLoading: { type: Boolean, default: false },
  isLoadingMore: { type: Boolean, default: false },
  hasMore: { type: Boolean, default: false },
  error: { type: String, default: null },
  hasActiveFilters: { type: Boolean, default: false },
  photoUrls: { type: Object, default: () => ({}) },
})

const emit = defineEmits([
  'load-more',
  'retry',
  'reset-filters',
  'create',
  'detail',
  'edit',
  'toggle-status',
  'ensure-photo',
])

function initials(name) {
  const parts = String(name || 'P')
    .trim()
    .split(/\s+/)
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

async function onInfiniteLoad(index, done) {
  await emit('load-more', done)
}

watch(
  () => props.items,
  (list) => {
    list.forEach((pegawai) => {
      if (pegawai.has_foto && !props.photoUrls[pegawai.id]) {
        emit('ensure-photo', pegawai)
      }
    })
  },
  { immediate: true },
)
</script>

<style scoped lang="scss">
.pegawai-list-card {
  border-color: var(--unik-border);
  border-radius: 14px;
  background: var(--unik-surface);
  overflow: hidden;
}

.pegawai-state {
  display: grid;
  min-height: 260px;
  place-content: center;
  justify-items: center;
  padding: 32px 20px;
  text-align: center;
  color: var(--unik-text-muted);
  gap: 8px;
}

.pegawai-state h3 {
  margin: 6px 0 0;
  color: var(--unik-text);
  font-size: 1.08rem;
  font-weight: 700;
}

.pegawai-state p {
  margin: 0 0 10px;
  max-width: 420px;
  font-size: 0.9rem;
}

.pegawai-table-header {
  display: grid;
  grid-template-columns: 2.2fr 1.5fr 1.6fr 0.7fr 0.9fr;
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

.pegawai-row {
  display: grid;
  grid-template-columns: 2.2fr 1.5fr 1.6fr 0.7fr 0.9fr;
  gap: 14px;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid var(--unik-divider);
  transition: background 0.15s ease;
}

.pegawai-row:hover {
  background: var(--unik-surface-hover);
}

.pegawai-cell--identity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.pegawai-avatar {
  flex: 0 0 auto;
}

.pegawai-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pegawai-identity-copy {
  min-width: 0;
}

.pegawai-name {
  color: var(--unik-text);
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pegawai-name:hover {
  color: var(--unik-action);
}

.pegawai-meta {
  color: var(--unik-text-muted);
  font-size: 0.78rem;
  margin-top: 2px;
}

.pegawai-code {
  color: var(--unik-action);
  font-weight: 600;
}

.pegawai-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.pegawai-cell--status {
  display: flex;
  justify-content: center;
}

.pegawai-cell--actions {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
}

.pegawai-load-more {
  display: flex;
  justify-content: center;
  padding: 12px;
}

@media (max-width: 960px) {
  .pegawai-table-header {
    display: none;
  }

  .pegawai-row {
    grid-template-columns: 1fr;
    gap: 10px;
    padding: 16px;
  }

  .pegawai-cell--status,
  .pegawai-cell--actions {
    justify-content: flex-start;
  }
}
</style>
