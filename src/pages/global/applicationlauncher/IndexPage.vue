<template>
  <q-page class="launcher-page">
    <LauncherHeader
      :user="authStore.user"
      @open-dashboard="navigateToRoute('/dashboard')"
      @notify-unavailable="notifyUnavailable"
      @logout="handleLogout"
    />

    <main class="launcher-content">
      <section class="welcome-banner" aria-label="Sapaan pengguna">
        <img :src="clinicReception" alt="Interior resepsionis Klinik Spesialis U-NIK" />
        <div class="welcome-banner__overlay"></div>
        <div class="welcome-banner__content">
          <p class="welcome-banner__eyebrow">Sistem Informasi Manajemen Klinik</p>
          <h1>Selamat datang, {{ authStore.user?.name ?? 'Pengguna' }}.</h1>
          <p class="welcome-banner__message">Akses layanan operasional klinik dari satu tempat.</p>
        </div>
        <div class="welcome-banner__time">
          <span>{{ formattedDate }}</span>
          <strong>{{ formattedTime }}</strong>
        </div>
      </section>

      <q-breadcrumbs class="launcher-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el v-if="activeMenu" :label="activeMenu.nama" />
        <q-breadcrumbs-el v-else-if="isUnknownMenuCode" label="Menu tidak ditemukan" />
      </q-breadcrumbs>

      <section class="menu-section" aria-labelledby="menu-title">
        <div class="menu-section__heading">
          <div>
            <p class="section-kicker">
              {{ activeMenu ? 'Daftar submenu' : 'Application launcher' }}
            </p>
            <h2 id="menu-title">{{ activeMenu ? activeMenu.nama : 'Menu Utama' }}</h2>
            <p>
              {{
                activeMenu
                  ? 'Pilih layanan yang ingin digunakan.'
                  : 'Pilih layanan untuk memulai aktivitas Anda.'
              }}
            </p>
          </div>
          <q-btn
            v-if="activeMenu || isUnknownMenuCode"
            flat
            no-caps
            icon="arrow_back"
            label="Kembali ke menu utama"
            color="primary"
            @click="router.push('/')"
          />
        </div>

        <div class="menu-toolbar">
          <q-input
            v-model.trim="searchQuery"
            outlined
            dense
            clearable
            class="menu-search"
            :label="activeMenu ? 'Cari submenu' : 'Cari menu atau submenu'"
          >
            <template #prepend><q-icon name="search" /></template>
          </q-input>
          <div class="view-toggle" aria-label="Pilih tampilan menu">
            <q-btn
              flat
              round
              dense
              icon="grid_view"
              :class="{ 'view-toggle__active': menuStore.viewMode === 'grid' }"
              aria-label="Tampilan grid"
              @click="menuStore.setViewMode('grid')"
            />
            <q-btn
              flat
              round
              dense
              icon="view_list"
              :class="{ 'view-toggle__active': menuStore.viewMode === 'list' }"
              aria-label="Tampilan daftar"
              @click="menuStore.setViewMode('list')"
            />
          </div>
        </div>

        <div v-if="menuStore.isLoading" class="menu-state menu-state--loading">
          <q-spinner color="primary" size="38px" />
          <p>Memuat menu aplikasi...</p>
        </div>

        <div v-else-if="menuStore.error" class="menu-state">
          <q-icon name="cloud_off" size="42px" color="negative" />
          <h3>Menu belum dapat dimuat</h3>
          <p>{{ menuStore.error }}</p>
          <div class="menu-state__actions">
            <q-btn
              color="primary"
              unelevated
              no-caps
              label="Coba lagi"
              @click="menuStore.fetchMenus(true)"
            />
          </div>
        </div>

        <div v-else-if="isUnknownMenuCode" class="menu-state">
          <q-icon name="folder_off" size="42px" color="primary" />
          <h3>Menu tidak ditemukan</h3>
          <p>Menu yang Anda pilih tidak tersedia atau belum diaktifkan.</p>
          <q-btn
            color="primary"
            unelevated
            no-caps
            label="Kembali ke menu utama"
            @click="router.push('/')"
          />
        </div>

        <div
          v-else-if="visibleItems.length === 0 && matchedSubmenus.length === 0"
          class="menu-state"
        >
          <q-icon name="search_off" size="42px" color="primary" />
          <h3>Menu tidak ditemukan</h3>
          <p>Coba gunakan kata kunci lain.</p>
          <q-btn flat color="primary" no-caps label="Hapus pencarian" @click="searchQuery = ''" />
        </div>

        <template v-else>
          <div
            v-if="visibleItems.length > 0"
            class="menu-items"
            :class="`menu-items--${menuStore.viewMode}`"
          >
            <MenuCard
              v-for="item in visibleItems"
              :key="item.kode"
              :item="item"
              :view-mode="menuStore.viewMode"
              :color="activeMenu?.warna ?? 'var(--unik-action)'"
              @select="handleItemSelect"
            />
          </div>

          <div v-if="matchedSubmenus.length > 0" class="submenu-matches">
            <h3 class="submenu-matches__title">Submenu yang cocok</h3>
            <div class="menu-items" :class="`menu-items--${menuStore.viewMode}`">
              <MenuCard
                v-for="sub in matchedSubmenus"
                :key="sub.kode"
                :item="sub"
                :view-mode="menuStore.viewMode"
                :color="sub.parentColor"
                @select="handleItemSelect"
              />
            </div>
          </div>
        </template>
      </section>
    </main>
  </q-page>
</template>

<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { notifyInfo, notifyUnavailable } from '@/utils/notify'
import { useAuthStore } from '@/stores/global/auth'
import { useMenuStore } from '@/stores/global/menu'
import clinicReception from '@/assets/images/unik-specialist-reception-wall-sign.png'

const LauncherHeader = defineAsyncComponent(() => import('@/components/LauncherHeader.vue'))
const MenuCard = defineAsyncComponent(() => import('@/components/MenuCard.vue'))

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const menuStore = useMenuStore()
const searchQuery = ref('')
const now = ref(new Date())
let clockInterval

const activeMenu = computed(() => {
  const menuCode = route.params.menuCode

  return menuCode ? (menuStore.menus.find((menu) => menu.kode === menuCode) ?? null) : null
})

const isUnknownMenuCode = computed(
  () =>
    Boolean(route.params.menuCode) && !menuStore.isLoading && !menuStore.error && !activeMenu.value,
)

function matchesKeyword(item, keyword) {
  if (!keyword) return true

  return [item.nama, item.deskripsi, item.kode]
    .filter(Boolean)
    .some((value) => value.toLocaleLowerCase('id-ID').includes(keyword))
}

const visibleItems = computed(() => {
  const keyword = (searchQuery.value ?? '').toLocaleLowerCase('id-ID')

  if (activeMenu.value) {
    return (activeMenu.value.submenus ?? []).filter((sub) => matchesKeyword(sub, keyword))
  }

  return menuStore.menus.filter(
    (menu) =>
      matchesKeyword(menu, keyword) ||
      (menu.submenus ?? []).some((sub) => matchesKeyword(sub, keyword)),
  )
})

const matchedSubmenus = computed(() => {
  const keyword = (searchQuery.value ?? '').toLocaleLowerCase('id-ID')

  if (activeMenu.value || !keyword) {
    return []
  }

  return menuStore.menus.flatMap((menu) =>
    (menu.submenus ?? [])
      .filter((sub) => matchesKeyword(sub, keyword))
      .map((sub) => ({
        ...sub,
        parentNama: menu.nama,
        parentColor: menu.warna,
      })),
  )
})

const formattedDate = computed(() =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now.value),
)

const formattedTime = computed(() =>
  new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(now.value),
)

function navigateToRoute(targetRoute) {
  if (!targetRoute) {
    notifyUnavailable()

    return
  }

  const resolvedRoute = router.resolve(targetRoute)
  const isUnavailableRoute =
    resolvedRoute.matched.length === 0 ||
    resolvedRoute.matched.some((matchedRoute) => matchedRoute.path.includes(':catchAll'))

  if (isUnavailableRoute) {
    notifyUnavailable()

    return
  }

  router.push(targetRoute)
}

function handleItemSelect(item) {
  if (item.submenus?.length) {
    router.push({ name: 'module-menu', params: { kode: item.kode } })

    return
  }

  navigateToRoute(item.route)
}

async function handleLogout() {
  await authStore.logout()
  notifyInfo('Anda telah keluar dari sistem.')
  await router.replace('/login')
}

watch(
  () => route.params.menuCode,
  () => {
    searchQuery.value = ''
  },
)

onMounted(() => {
  menuStore.fetchMenus()
  clockInterval = window.setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onBeforeUnmount(() => {
  window.clearInterval(clockInterval)
})
</script>

<style scoped lang="scss">
.launcher-page {
  min-height: 100vh;
  background: var(--unik-bg);
}

.launcher-content {
  width: min(100% - 48px, 1360px);
  margin: 0 auto;
  padding: 30px 0 54px;
}

.welcome-banner {
  position: relative;
  display: flex;
  min-height: 206px;
  overflow: hidden;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding: 31px 38px;
  border-radius: 18px;
  color: var(--unik-surface);
  isolation: isolate;
}

.welcome-banner > img,
.welcome-banner__overlay {
  position: absolute;
  z-index: -2;
  inset: 0;
  width: 100%;
  height: 100%;
}

.welcome-banner > img {
  object-fit: cover;
  object-position: center 59%;
}

.welcome-banner__overlay {
  z-index: -1;
  background: linear-gradient(
    90deg,
    rgba(var(--unik-text-rgb), 0.88),
    rgba(var(--unik-text-rgb), 0.58) 52%,
    rgba(var(--unik-text-rgb), 0.2)
  );
}

.welcome-banner__eyebrow,
.section-kicker {
  margin: 0 0 8px;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.welcome-banner h1 {
  margin: 0;
  font-size: clamp(1.65rem, 2.7vw, 2.35rem);
  line-height: 1.18;
}

.welcome-banner__message {
  margin: 9px 0 0;
  font-size: 0.93rem;
  opacity: 0.9;
}

.welcome-banner__time {
  display: grid;
  gap: 6px;
  align-self: flex-start;
  padding: 11px 0 0;
  text-align: right;
  white-space: nowrap;
}

.welcome-banner__time span {
  font-size: 0.76rem;
  font-weight: 600;
  opacity: 0.9;
}

.welcome-banner__time strong {
  font-size: 1.38rem;
  letter-spacing: 0.04em;
}

.launcher-breadcrumbs {
  margin: 24px 0 17px;
  color: var(--unik-text-muted);
  font-size: 0.78rem;
}

.menu-section {
  padding: 28px;
  border: 1px solid var(--unik-border);
  border-radius: 18px;
  background: var(--unik-surface);
}

.menu-section__heading,
.menu-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.section-kicker {
  color: var(--unik-action);
}

.menu-section h2 {
  margin: 0;
  color: var(--unik-text);
  font-size: clamp(1.4rem, 2vw, 1.75rem);
  line-height: 1.2;
}

.menu-section__heading > div > p:last-child {
  margin: 8px 0 0;
  color: var(--unik-text-muted);
  font-size: 0.9rem;
}

.menu-toolbar {
  margin: 26px 0 22px;
}

.menu-search {
  width: min(100%, 385px);
}

.menu-search :deep(.q-field__control) {
  height: 46px;
  border-radius: 9px;
}

.view-toggle {
  display: flex;
  flex: 0 0 auto;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--unik-border);
  border-radius: 9px;
}

.view-toggle__active {
  background: var(--unik-action-soft);
  color: var(--unik-action);
}

.menu-items {
  display: grid;
  gap: 16px;
}

.menu-items--grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.menu-items--list {
  grid-template-columns: 1fr;
}

.submenu-matches {
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid var(--unik-border);
}

.submenu-matches__title {
  margin: 0 0 16px;
  color: var(--unik-text);
  font-size: 1rem;
  font-weight: 700;
}

.menu-state {
  display: grid;
  min-height: 260px;
  place-content: center;
  justify-items: center;
  padding: 30px;
  color: var(--unik-text-muted);
  text-align: center;
}

.menu-state h3 {
  margin: 14px 0 6px;
  color: var(--unik-text);
  font-size: 1.05rem;
}

.menu-state p {
  max-width: 430px;
  margin: 0 0 18px;
  font-size: 0.9rem;
}

.menu-state__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.menu-state--loading p {
  margin-top: 14px;
}

@media (max-width: 1180px) {
  .launcher-content {
    width: min(100% - 40px, 1100px);
  }

  .menu-items--grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 850px) {
  .menu-items--grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .launcher-content {
    width: min(100% - 28px, 520px);
    padding-top: 16px;
  }

  .welcome-banner {
    min-height: 190px;
    padding: 26px 22px;
  }

  .welcome-banner__time {
    display: none;
  }

  .welcome-banner h1 {
    max-width: 290px;
  }

  .welcome-banner__message {
    max-width: 270px;
    font-size: 0.84rem;
  }

  .menu-section {
    padding: 21px 18px;
  }

  .menu-section__heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 15px;
  }

  .menu-toolbar {
    gap: 10px;
    margin-top: 21px;
  }

  .menu-search {
    flex: 1 1 auto;
    min-width: 0;
    width: auto;
  }

  .menu-items--grid {
    grid-template-columns: 1fr;
  }
}
</style>
