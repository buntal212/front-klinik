<template>
  <q-layout view="lHh Lpr lFf" class="module-layout">
    <q-header bordered class="module-header">
      <q-toolbar class="module-header__toolbar">
        <q-btn flat round dense icon="menu" aria-label="Toggle sidebar" @click="toggleDrawer" />
        <q-separator vertical inset class="q-mx-md module-header__divider" />

        <div class="module-header__clinic">
          <q-icon name="location_on" size="25px" />
          <div>
            <strong>Klinik U-NIK</strong>
            <span>Klinik Spesialis</span>
          </div>
        </div>

        <q-space />

        <q-btn
          flat
          round
          dense
          icon="notifications_none"
          aria-label="Notifikasi"
          @click="notifyUnavailable"
        >
          <q-badge floating rounded color="negative">3</q-badge>
        </q-btn>
        <q-btn
          flat
          round
          dense
          icon="help_outline"
          aria-label="Bantuan"
          @click="notifyUnavailable"
        />
        <q-separator vertical inset class="q-mx-sm module-header__divider" />
        <q-btn flat no-caps class="module-profile" aria-label="Profil pengguna">
          <q-avatar color="primary" text-color="white" size="40px">{{ userInitial }}</q-avatar>
          <span class="module-profile__name">{{ authStore.user?.name ?? 'Pengguna U-NIK' }}</span>
          <q-icon name="expand_more" size="19px" />
          <q-menu anchor="bottom right" self="top right" auto-close>
            <q-list style="min-width: 190px">
              <q-item>
                <q-item-section>
                  <q-item-label class="text-weight-bold">{{ authStore.user?.name }}</q-item-label>
                  <q-item-label caption>@{{ authStore.user?.username }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup @click="logout">
                <q-item-section avatar><q-icon name="logout" color="negative" /></q-item-section>
                <q-item-section class="text-negative">Keluar</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="drawerOpen"
      :behavior="isMobile ? 'mobile' : 'desktop'"
      :overlay="isMobile"
      :mini="isCollapsed && !isMobile"
      :width="278"
      :mini-width="74"
      :breakpoint="1023"
      dark
      class="module-drawer"
      content-class="module-drawer__content"
    >
      <div class="module-drawer__surface">
        <div class="module-drawer__brand">
          <img :src="unikLogo" alt="U-NIK" />
        </div>

        <div class="module-drawer__scroll">
          <q-list class="module-navigation">
            <div v-if="menuStore.isLoading && !activeMenu" class="module-navigation__loading">
              <q-spinner color="white" size="22px" />
            </div>

            <template v-else-if="activeMenu">
              <q-item-label header class="module-navigation__section">
                {{ activeMenu.nama }}
              </q-item-label>

              <q-item
                v-for="sub in activeSubmenus"
                :key="sub.kode"
                clickable
                :active="isSubActive(sub)"
                active-class="submenu--active"
                class="module-navigation__item"
                @click="openSubmenu(sub)"
              >
                <q-item-section avatar>
                  <q-icon :name="sub.icon || 'circle'" />
                </q-item-section>
                <q-item-section>{{ sub.nama }}</q-item-section>
                <q-tooltip v-if="isCollapsed && !isMobile" anchor="center right" self="center left">
                  {{ sub.nama }}
                </q-tooltip>
              </q-item>

              <div v-if="activeSubmenus.length === 0" class="module-navigation__empty">
                Belum ada submenu aktif.
              </div>
            </template>
          </q-list>
        </div>

        <q-btn
          flat
          no-caps
          icon="home"
          label="Kembali ke Beranda"
          class="module-drawer__home"
          @click="goHome"
        />
      </div>
    </q-drawer>

    <q-page-container class="module-page-container">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { notifyUnavailable } from '@/utils/notify'
import { useRoute, useRouter } from 'vue-router'
import unikLogo from '@/assets/images/logo_unik_512px.png'
import { useAuthStore } from '@/stores/global/auth'
import { matchesRoutePath, normalizeRoutePath, useMenuStore } from '@/stores/global/menu'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const menuStore = useMenuStore()
const isMobile = computed(() => $q.screen.lt.md)
const drawerOpen = ref(!isMobile.value)
const isCollapsed = ref(false)

const userInitial = computed(() => (authStore.user?.name ?? 'U').charAt(0).toUpperCase())
const activeMenu = computed(() => menuStore.findMenuByRoute(route))
const activeSubmenus = computed(() => activeMenu.value?.submenus ?? [])

const activeSubmenuKode = computed(() => {
  const currentPath = normalizeRoutePath(route.path)
  if (!currentPath) return null

  let bestMatch = null

  for (const sub of activeSubmenus.value) {
    if (!sub.route) continue

    const subRoute = normalizeRoutePath(sub.route)
    if (currentPath === subRoute) {
      return sub.kode
    }

    if (matchesRoutePath(currentPath, subRoute)) {
      if (!bestMatch || subRoute.length > bestMatch.length) {
        bestMatch = { kode: sub.kode, length: subRoute.length }
      }
    }
  }

  return bestMatch?.kode ?? null
})

function isSubActive(submenu) {
  return Boolean(submenu?.kode && activeSubmenuKode.value === submenu.kode)
}

function closeMobileDrawer() {
  if (isMobile.value) drawerOpen.value = false
}

function goHome() {
  closeMobileDrawer()
  router.push('/')
}

function openSubmenu(submenu) {
  const target = submenu.route ? router.resolve(submenu.route) : null
  const isAvailable =
    target &&
    target.matched.length > 0 &&
    !target.matched.some((item) => item.path.includes(':catchAll'))

  if (isAvailable) router.push(submenu.route)
  else notifyUnavailable()

  closeMobileDrawer()
}

function toggleDrawer() {
  if (isMobile.value) {
    drawerOpen.value = !drawerOpen.value
    return
  }

  if (!drawerOpen.value) {
    drawerOpen.value = true
    isCollapsed.value = false
    return
  }

  isCollapsed.value = !isCollapsed.value
}

watch(isMobile, (mobile) => {
  drawerOpen.value = !mobile
})

watch(
  () => route.fullPath,
  () => {
    closeMobileDrawer()
  },
)

async function logout() {
  await authStore.logout()
  await router.replace('/login')
}

onMounted(() => {
  menuStore.fetchMenus()
})
</script>

<style scoped lang="scss">
.module-layout,
.module-page-container {
  background: var(--unik-bg);
}

.module-header {
  background: var(--unik-surface);
  color: var(--unik-text);
  border-color: var(--unik-border);
  box-shadow: 0 2px 10px rgba(var(--unik-text-rgb), 0.04);
}

.module-header__toolbar {
  min-height: 76px;
  padding: 0 26px;
}

.module-header__clinic {
  display: flex;
  align-items: center;
  gap: 11px;
  color: var(--unik-text);
  line-height: 1.25;
}

.module-header__clinic .q-icon {
  color: var(--unik-action);
}
.module-header__clinic strong,
.module-header__clinic span {
  display: block;
}
.module-header__clinic strong {
  font-size: 1rem;
}
.module-header__clinic span {
  color: var(--unik-text-soft);
  font-size: 0.78rem;
}
.module-header__divider {
  background: var(--unik-border);
}
.module-profile {
  gap: 9px;
  margin-left: 5px;
  color: var(--unik-text);
}
.module-profile__name {
  max-width: 170px;
  overflow: hidden;
  font-size: 0.85rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.module-drawer {
  color: var(--unik-surface);
  background: var(--unik-text) !important;
}

/* QDrawer merender konten internal sendiri; :deep memastikan warna dan tinggi menembus scoped CSS. */
.module-drawer :deep(.module-drawer__content),
.module-drawer :deep(.q-drawer__content) {
  display: flex;
  height: 100%;
  overflow: hidden;
  flex-direction: column;
  background: var(--unik-text) !important;
  color: var(--unik-surface);
}

.module-drawer__brand {
  display: flex;
  min-height: 77px;
  flex: 0 0 auto;
  align-items: center;
  padding: 12px 22px;
  border-bottom: 1px solid rgba(var(--unik-surface-rgb), 0.11);
}

.module-drawer__brand img {
  display: block;
  width: 154px;
  max-width: 100%;
  height: 46px;
  object-fit: contain;
  object-position: left center;
  filter: brightness(0) invert(1) grayscale(1) contrast(2.2);
}
.module-drawer__scroll {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.module-navigation {
  padding: 14px 9px 12px;
}

.module-navigation__section {
  padding: 6px 13px 10px;
  color: var(--unik-text-faint);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.3;
  text-transform: uppercase;
}

.module-navigation__loading {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.module-navigation__empty {
  padding: 8px 13px;
  color: var(--unik-text-faint);
  font-size: 0.84rem;
}

.module-drawer :deep(.q-item) {
  min-height: 48px;
  margin: 2px 0;
  padding: 0 13px;
  border-radius: 9px;
  color: var(--unik-surface-alt);
  font-size: 0.92rem;
  font-weight: 600;
}

.module-drawer :deep(.q-item__section--avatar) {
  min-width: 40px;
  color: inherit;
}
.module-drawer :deep(.q-item:hover) {
  background: rgba(var(--unik-surface-rgb), 0.075);
}
.module-drawer :deep(.submenu--active) {
  background: var(--unik-action);
  color: var(--unik-surface);
  font-weight: 700;
  box-shadow: 0 7px 16px rgba(var(--unik-shadow-rgb), 0.2);
}

.module-drawer__home {
  width: calc(100% - 18px);
  min-height: 44px;
  flex: 0 0 auto;
  margin: 8px 9px 14px;
  color: var(--unik-border-soft);
  border-top: 1px solid rgba(var(--unik-surface-rgb), 0.11);
  border-radius: 8px;
  text-align: left;
}

.module-drawer__surface {
  display: flex;
  height: 100%;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  background: var(--unik-text);
}

@media (max-width: 1023px) {
  .module-header__toolbar {
    min-height: 64px;
    padding: 0 15px;
  }
}

@media (max-width: 600px) {
  .module-header__clinic,
  .module-header__divider,
  .module-profile__name,
  .module-profile > .q-icon {
    display: none;
  }
}
</style>

<style lang="scss">
/* Konten drawer Quasar diposisikan di luar pohon elemen scoped. */
.module-drawer__content,
.module-drawer .q-drawer__content {
  display: flex;
  height: 100%;
  max-height: 100vh;
  max-height: 100dvh;
  overflow: hidden;
  flex-direction: column;
  background: var(--unik-text) !important;
  color: var(--unik-surface);
}

.module-drawer__surface {
  position: sticky;
  top: 0;
  display: flex;
  height: 100%;
  max-height: 100vh;
  max-height: 100dvh;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  background: var(--unik-text);
}

.module-drawer__content .module-navigation__section {
  padding: 6px 13px 10px;
  color: var(--unik-text-faint) !important;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.3;
  text-transform: uppercase;
}

.module-drawer__content .q-item {
  min-height: 48px;
  margin: 2px 0;
  padding: 0 13px;
  border-radius: 9px;
  color: var(--unik-surface-alt) !important;
  font-size: 0.94rem;
  font-weight: 600;
}

.module-drawer__content .q-item__section--avatar {
  min-width: 40px;
}
.module-drawer__content .q-item__section,
.module-drawer__content .q-item .q-icon {
  color: var(--unik-surface-alt) !important;
}
.module-drawer__content .q-item:hover {
  background: rgba(var(--unik-surface-rgb), 0.075);
}
.module-drawer__content .submenu--active {
  background: var(--unik-action) !important;
  color: var(--unik-surface) !important;
  font-weight: 700;
  box-shadow: 0 7px 16px rgba(var(--unik-shadow-rgb), 0.2);
}

.q-drawer--mini .module-drawer__brand {
  justify-content: center;
  padding: 12px 10px;
}

.q-drawer--mini .module-drawer__brand img {
  width: 46px;
  height: 36px;
  object-position: center;
}

.q-drawer--mini .module-navigation__section,
.q-drawer--mini .module-navigation__empty,
.q-drawer--mini .q-item__section:not(.q-item__section--avatar),
.q-drawer--mini .module-drawer__home .block {
  display: none !important;
}

.q-drawer--mini .module-navigation__item {
  justify-content: center;
  padding: 0;
}

.q-drawer--mini .module-navigation__item .q-item__section--avatar {
  min-width: auto;
  padding-right: 0;
}

.q-drawer--mini .module-drawer__home {
  width: calc(100% - 16px);
  margin: 8px;
  padding: 0;
}
</style>
