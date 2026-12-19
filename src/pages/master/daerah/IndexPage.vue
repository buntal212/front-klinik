<template>
  <q-page class="daerah-page">
    <div class="daerah-container unik-page-container">
      <q-breadcrumbs class="daerah-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Master" to="/menu/master" />
        <q-breadcrumbs-el label="Daerah" />
      </q-breadcrumbs>

      <div class="daerah-header">
        <div>
          <h1>Master Daerah</h1>
          <p>
            Referensi wilayah administratif Indonesia sesuai kode Kemendagri (provinsi hingga
            desa/kelurahan).
          </p>
        </div>
        <q-chip outline color="primary" icon="lock_outline" class="text-weight-medium">
          Referensi Read-Only
        </q-chip>
      </div>

      <div class="row q-col-gutter-md q-mb-lg">
        <div v-for="card in summaryCards" :key="card.tab" class="col-12 col-sm-6 col-lg-3">
          <q-card
            flat
            bordered
            class="summary-card summary-card--clickable"
            :class="{ 'summary-card--active': activeTab === card.tab }"
            @click="switchTab(card.tab)"
          >
            <q-card-section class="row items-center justify-between no-wrap">
              <div>
                <div class="summary-label">{{ card.label }}</div>
                <div class="summary-value">{{ formatNumber(card.value) }}</div>
              </div>
              <div class="summary-icon" :style="{ background: card.bg, color: card.color }">
                <q-icon :name="card.icon" size="24px" />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-card flat bordered class="tabs-card q-mb-md">
        <q-tabs
          v-model="activeTab"
          align="left"
          active-color="primary"
          indicator-color="primary"
          class="text-unik-text-muted q-px-sm"
          outside-arrows
          mobile-arrows
          @update:model-value="onTabChange"
        >
          <q-tab name="provinsi" icon="public" label="Provinsi" no-caps />
          <q-tab name="kabupaten" icon="location_city" label="Kabupaten/Kota" no-caps />
          <q-tab name="kecamatan" icon="account_balance" label="Kecamatan" no-caps />
          <q-tab name="kelurahan" icon="home_work" label="Desa/Kelurahan" no-caps />
        </q-tabs>
      </q-card>

      <q-card flat bordered class="filter-card q-mb-md">
        <q-card-section class="row q-col-gutter-sm items-center">
          <div class="col-12" :class="searchColumnClass">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              :label="`Cari kode atau nama ${activeTabLabel}`"
              @update:model-value="reloadActiveTab"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>

          <div v-if="activeTab !== 'provinsi'" class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="filters.provinsi_kode"
              outlined
              dense
              clearable
              use-input
              input-debounce="250"
              emit-value
              map-options
              option-value="kode"
              :option-label="formatOptionLabel"
              :options="options.provinsi"
              label="Filter Provinsi"
              @filter="filterProvinsiOptions"
              @update:model-value="onProvinsiFilterChange"
            />
          </div>

          <div
            v-if="activeTab === 'kecamatan' || activeTab === 'kelurahan'"
            class="col-12 col-sm-6 col-md-3"
          >
            <q-select
              v-model="filters.kabupaten_kode"
              outlined
              dense
              clearable
              use-input
              input-debounce="250"
              emit-value
              map-options
              option-value="kode"
              :option-label="formatOptionLabel"
              :options="options.kabupaten"
              label="Filter Kabupaten/Kota"
              @filter="filterKabupatenOptions"
              @update:model-value="onKabupatenFilterChange"
            />
          </div>

          <div v-if="activeTab === 'kelurahan'" class="col-12 col-sm-6 col-md-3">
            <q-select
              v-model="filters.kecamatan_kode"
              outlined
              dense
              clearable
              use-input
              input-debounce="250"
              emit-value
              map-options
              option-value="kode"
              :option-label="formatOptionLabel"
              :options="options.kecamatan"
              label="Filter Kecamatan"
              @filter="filterKecamatanOptions"
              @update:model-value="reloadActiveTab"
            />
          </div>
        </q-card-section>
      </q-card>

      <q-tab-panels v-model="activeTab" animated class="bg-transparent">
        <q-tab-panel name="provinsi" class="q-pa-none">
          <ListProvinsi
            :items="daerahStore.levels.provinsi.items"
            :total="daerahStore.levels.provinsi.total"
            :is-loading="daerahStore.levels.provinsi.isLoading"
            :is-loading-more="daerahStore.levels.provinsi.isLoadingMore"
            :has-more="daerahStore.levels.provinsi.hasMore"
            :error="daerahStore.levels.provinsi.error"
            :has-active-filters="hasActiveFilters"
            @load-more="loadMore('provinsi', $event)"
            @retry="reloadActiveTab"
            @reset-filters="resetFilters"
            @select="drillToKabupaten"
          />
        </q-tab-panel>

        <q-tab-panel name="kabupaten" class="q-pa-none">
          <ListKabupaten
            :items="daerahStore.levels.kabupaten.items"
            :total="daerahStore.levels.kabupaten.total"
            :is-loading="daerahStore.levels.kabupaten.isLoading"
            :is-loading-more="daerahStore.levels.kabupaten.isLoadingMore"
            :has-more="daerahStore.levels.kabupaten.hasMore"
            :error="daerahStore.levels.kabupaten.error"
            :has-active-filters="hasActiveFilters"
            @load-more="loadMore('kabupaten', $event)"
            @retry="reloadActiveTab"
            @reset-filters="resetFilters"
            @select="drillToKecamatan"
          />
        </q-tab-panel>

        <q-tab-panel name="kecamatan" class="q-pa-none">
          <ListKecamatan
            :items="daerahStore.levels.kecamatan.items"
            :total="daerahStore.levels.kecamatan.total"
            :is-loading="daerahStore.levels.kecamatan.isLoading"
            :is-loading-more="daerahStore.levels.kecamatan.isLoadingMore"
            :has-more="daerahStore.levels.kecamatan.hasMore"
            :error="daerahStore.levels.kecamatan.error"
            :has-active-filters="hasActiveFilters"
            @load-more="loadMore('kecamatan', $event)"
            @retry="reloadActiveTab"
            @reset-filters="resetFilters"
            @select="drillToKelurahan"
          />
        </q-tab-panel>

        <q-tab-panel name="kelurahan" class="q-pa-none">
          <ListKelurahan
            :items="daerahStore.levels.kelurahan.items"
            :total="daerahStore.levels.kelurahan.total"
            :is-loading="daerahStore.levels.kelurahan.isLoading"
            :is-loading-more="daerahStore.levels.kelurahan.isLoadingMore"
            :has-more="daerahStore.levels.kelurahan.hasMore"
            :error="daerahStore.levels.kelurahan.error"
            :has-active-filters="hasActiveFilters"
            @load-more="loadMore('kelurahan', $event)"
            @retry="reloadActiveTab"
            @reset-filters="resetFilters"
          />
        </q-tab-panel>
      </q-tab-panels>
    </div>
  </q-page>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, reactive, ref } from 'vue'
import { useDaerahStore } from '@/stores/master/daerah'

const ListProvinsi = defineAsyncComponent(() => import('./comp/ListProvinsi.vue'))
const ListKabupaten = defineAsyncComponent(() => import('./comp/ListKabupaten.vue'))
const ListKecamatan = defineAsyncComponent(() => import('./comp/ListKecamatan.vue'))
const ListKelurahan = defineAsyncComponent(() => import('./comp/ListKelurahan.vue'))

const daerahStore = useDaerahStore()
const activeTab = ref('provinsi')

const filters = reactive({
  search: '',
  provinsi_kode: null,
  kabupaten_kode: null,
  kecamatan_kode: null,
})

const options = reactive({
  provinsi: [],
  kabupaten: [],
  kecamatan: [],
})

const tabLabels = {
  provinsi: 'provinsi',
  kabupaten: 'kabupaten/kota',
  kecamatan: 'kecamatan',
  kelurahan: 'desa/kelurahan',
}

const activeTabLabel = computed(() => tabLabels[activeTab.value] ?? 'wilayah')

const searchColumnClass = computed(() => {
  if (activeTab.value === 'provinsi') return 'col-md-12'
  if (activeTab.value === 'kabupaten') return 'col-md-9'
  if (activeTab.value === 'kecamatan') return 'col-md-6'
  return 'col-md-3'
})

const hasActiveFilters = computed(() => {
  if (filters.search) return true
  if (activeTab.value === 'kabupaten') return Boolean(filters.provinsi_kode)
  if (activeTab.value === 'kecamatan') {
    return Boolean(filters.provinsi_kode || filters.kabupaten_kode)
  }
  if (activeTab.value === 'kelurahan') {
    return Boolean(filters.provinsi_kode || filters.kabupaten_kode || filters.kecamatan_kode)
  }
  return false
})

const summaryCards = computed(() => [
  {
    tab: 'provinsi',
    label: 'Provinsi',
    value: daerahStore.summary?.provinsi ?? 0,
    icon: 'public',
    bg: 'var(--unik-action-soft)',
    color: 'var(--unik-action)',
  },
  {
    tab: 'kabupaten',
    label: 'Kabupaten / Kota',
    value: daerahStore.summary?.kabupaten ?? 0,
    icon: 'location_city',
    bg: 'var(--unik-positive-soft)',
    color: 'var(--unik-positive-strong)',
  },
  {
    tab: 'kecamatan',
    label: 'Kecamatan',
    value: daerahStore.summary?.kecamatan ?? 0,
    icon: 'account_balance',
    bg: 'var(--unik-info-soft)',
    color: 'var(--unik-info-strong)',
  },
  {
    tab: 'kelurahan',
    label: 'Desa / Kelurahan',
    value: daerahStore.summary?.kelurahan ?? 0,
    icon: 'home_work',
    bg: 'var(--unik-warning-soft)',
    color: 'var(--unik-warning-strong)',
  },
])

function formatNumber(val) {
  return new Intl.NumberFormat('id-ID').format(Number(val ?? 0))
}

function formatOptionLabel(option) {
  return option ? `${option.kode} — ${option.nama}` : ''
}

function buildFiltersFor(level) {
  const params = {
    search: filters.search || undefined,
  }

  if (level === 'kabupaten' || level === 'kecamatan' || level === 'kelurahan') {
    params.provinsi_kode = filters.provinsi_kode || undefined
  }
  if (level === 'kecamatan' || level === 'kelurahan') {
    params.kabupaten_kode = filters.kabupaten_kode || undefined
  }
  if (level === 'kelurahan') {
    params.kecamatan_kode = filters.kecamatan_kode || undefined
  }

  return params
}

function reloadLevel(level) {
  daerahStore.fetchLevel(level, buildFiltersFor(level), true)
}

function reloadActiveTab() {
  reloadLevel(activeTab.value)
}

async function loadMore(level, done) {
  await daerahStore.fetchLevel(level, buildFiltersFor(level), false)
  if (typeof done === 'function') {
    done(!daerahStore.levels[level].hasMore)
  }
}

function switchTab(tab) {
  activeTab.value = tab
  onTabChange(tab)
}

function onTabChange(tab) {
  reloadLevel(tab)
}

async function loadProvinsiOptions(search = '') {
  options.provinsi = await daerahStore.fetchOptions('provinsi', { search, per_page: 50 })
}

async function loadKabupatenOptions(search = '') {
  options.kabupaten = await daerahStore.fetchOptions('kabupaten', {
    provinsi_kode: filters.provinsi_kode || undefined,
    search,
    per_page: 50,
  })
}

async function loadKecamatanOptions(search = '') {
  options.kecamatan = await daerahStore.fetchOptions('kecamatan', {
    provinsi_kode: filters.provinsi_kode || undefined,
    kabupaten_kode: filters.kabupaten_kode || undefined,
    search,
    per_page: 50,
  })
}

function makeSelectFilter(loader) {
  return (val, update) => {
    update(async () => {
      await loader(val)
    })
  }
}

const filterProvinsiOptions = makeSelectFilter(loadProvinsiOptions)
const filterKabupatenOptions = makeSelectFilter(loadKabupatenOptions)
const filterKecamatanOptions = makeSelectFilter(loadKecamatanOptions)

async function onProvinsiFilterChange() {
  filters.kabupaten_kode = null
  filters.kecamatan_kode = null
  reloadActiveTab()
  await Promise.all([loadKabupatenOptions(), loadKecamatanOptions()])
}

async function onKabupatenFilterChange() {
  filters.kecamatan_kode = null
  reloadActiveTab()
  await loadKecamatanOptions()
}

async function resetFilters() {
  filters.search = ''
  filters.provinsi_kode = null
  filters.kabupaten_kode = null
  filters.kecamatan_kode = null
  reloadActiveTab()
  await Promise.all([loadProvinsiOptions(), loadKabupatenOptions(), loadKecamatanOptions()])
}

async function drillToKabupaten(provinsi) {
  filters.search = ''
  filters.provinsi_kode = provinsi.kode
  filters.kabupaten_kode = null
  filters.kecamatan_kode = null
  options.provinsi = [provinsi, ...options.provinsi.filter((o) => o.kode !== provinsi.kode)]
  activeTab.value = 'kabupaten'
  reloadLevel('kabupaten')
  await loadKabupatenOptions()
}

async function drillToKecamatan(kabupaten) {
  filters.search = ''
  filters.provinsi_kode = kabupaten.provinsi_kode || filters.provinsi_kode
  filters.kabupaten_kode = kabupaten.kode
  filters.kecamatan_kode = null
  options.kabupaten = [kabupaten, ...options.kabupaten.filter((o) => o.kode !== kabupaten.kode)]
  activeTab.value = 'kecamatan'
  reloadLevel('kecamatan')
  await loadKecamatanOptions()
}

function drillToKelurahan(kecamatan) {
  filters.search = ''
  filters.provinsi_kode = kecamatan.kabupaten?.provinsi_kode || filters.provinsi_kode
  filters.kabupaten_kode = kecamatan.kabupaten_kode || filters.kabupaten_kode
  filters.kecamatan_kode = kecamatan.kode
  options.kecamatan = [kecamatan, ...options.kecamatan.filter((o) => o.kode !== kecamatan.kode)]
  activeTab.value = 'kelurahan'
  reloadLevel('kelurahan')
}

onMounted(() => {
  daerahStore.fetchSummary()
  reloadLevel('provinsi')
  loadProvinsiOptions()
  loadKabupatenOptions()
  loadKecamatanOptions()
})
</script>

<style scoped lang="scss">
.daerah-page {
  background: var(--unik-bg);
}

.daerah-container {
  // Jarak halaman diatur kelas global .unik-page-container.
}

.daerah-breadcrumbs {
  margin-bottom: 14px;
  color: var(--unik-text-muted);
  font-size: 0.86rem;
  font-weight: 600;
}

.daerah-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.daerah-header h1 {
  margin: 0;
  color: var(--unik-text);
  font-size: 1.55rem;
  font-weight: 800;
  line-height: 1.2;
}

.daerah-header p {
  margin: 4px 0 0;
  color: var(--unik-text-muted);
  font-size: 0.9rem;
}

.summary-card,
.tabs-card,
.filter-card {
  border-color: var(--unik-border);
  border-radius: 14px;
  background: var(--unik-surface);
}

.summary-card--clickable {
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}

.summary-card--clickable:hover,
.summary-card--active {
  border-color: var(--unik-action);
  box-shadow: 0 6px 16px rgba(var(--unik-action-rgb), 0.08);
}

.summary-label {
  color: var(--unik-text-muted);
  font-size: 0.8rem;
  font-weight: 600;
}

.summary-value {
  margin-top: 4px;
  color: var(--unik-text);
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.15;
}

.summary-icon {
  display: grid;
  width: 46px;
  height: 46px;
  place-items: center;
  border-radius: 12px;
}
</style>
