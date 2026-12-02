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
      show-if-above
      :mini="isCollapsed"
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
          <div class="module-drawer__brand-copy">
            <strong>U-NIK</strong>
            <span>Klinik Spesialis</span>
          </div>
        </div>

        <div class="module-drawer__scroll">
          <q-list class="module-navigation">
            <template v-for="menu in menuStore.menus" :key="menu.kode">
              <q-expansion-item
                v-if="menu.submenus?.length"
                :model-value="isExpanded(menu)"
                :header-class="isMenuActive(menu) ? 'menu-parent--active' : ''"
                expand-icon-class="module-navigation__expand-icon"
                @update:model-value="setExpanded(menu.kode, $event)"
              >
                <template #header>
                  <q-item-section avatar><q-icon :name="menu.icon" /></q-item-section>
                  <q-item-section>{{ menu.nama }}</q-item-section>
                </template>
                <q-item
                  v-for="sub in menu.submenus"
                  :key="sub.kode"
                  clickable
                  :active="isSubActive(sub)"
                  active-class="submenu--active"
                  class="module-submenu"
                  @click="openSubmenu(sub)"
                >
                  <q-item-section avatar><q-icon name="circle" size="7px" /></q-item-section>
                  <q-item-section>{{ sub.nama }}</q-item-section>
                </q-item>
              </q-expansion-item>
              <q-item
                v-else
                clickable
                :active="isMenuActive(menu)"
                active-class="menu-parent--active"
                class="module-navigation__item"
                @click="openMenu(menu)"
              >
                <q-item-section avatar><q-icon :name="menu.icon" /></q-item-section>
                <q-item-section>{{ menu.nama }}</q-item-section>
              </q-item>
            </template>
          </q-list>
        </div>

        <q-btn
          flat
          no-caps
          icon="home"
          label="Kembali ke Beranda"
          class="module-drawer__home"
          @click="router.push('/')"
        />
      </div>
    </q-drawer>

    <q-page-container class="module-page-container">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import unikLogo from '@/assets/images/logo_unik_512px.png'
import { useAuthStore } from '@/stores/global/auth'
import { useMenuStore } from '@/stores/global/menu'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const menuStore = useMenuStore()
const drawerOpen = ref(true)
const isCollapsed = ref(false)
const expandedCodes = ref([])

const userInitial = computed(() => (authStore.user?.name ?? 'U').charAt(0).toUpperCase())

function isMenuActive(menu) {
  return route.params.kode === menu.kode || menu.submenus?.some((sub) => isSubActive(sub))
}

function isSubActive(submenu) {
  return Boolean(submenu.route && route.path === submenu.route)
}

function isExpanded(menu) {
  return isMenuActive(menu) || expandedCodes.value.includes(menu.kode)
}

function setExpanded(menuCode, isExpandedValue) {
  expandedCodes.value = isExpandedValue
    ? [...new Set([...expandedCodes.value, menuCode])]
    : expandedCodes.value.filter((code) => code !== menuCode)
}

function closeMobileDrawer() {
  if ($q.screen.lt.md) drawerOpen.value = false
}

function notifyUnavailable() {
  $q.notify({ message: 'Modul dalam pengembangan', color: 'info', position: 'top' })
}

function openMenu(menu) {
  if (menu.submenus?.length) router.push({ name: 'module-menu', params: { kode: menu.kode } })
  else notifyUnavailable()

  closeMobileDrawer()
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
  if ($q.screen.lt.md) drawerOpen.value = !drawerOpen.value
  else isCollapsed.value = !isCollapsed.value
}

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
  background: #f5f7fa;
}

.module-header {
  background: #fff;
  color: #102a43;
  border-color: #dde7f0;
  box-shadow: 0 2px 10px rgba(16, 42, 67, 0.04);
}

.module-header__toolbar {
  min-height: 76px;
  padding: 0 26px;
}

.module-header__clinic {
  display: flex;
  align-items: center;
  gap: 11px;
  color: #102a43;
  line-height: 1.25;
}

.module-header__clinic .q-icon {
  color: #195eaa;
}
.module-header__clinic strong,
.module-header__clinic span {
  display: block;
}
.module-header__clinic strong {
  font-size: 1rem;
}
.module-header__clinic span {
  color: #536b87;
  font-size: 0.78rem;
}
.module-header__divider {
  background: #dce5ef;
}
.module-profile {
  gap: 9px;
  margin-left: 5px;
  color: #102a43;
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
  color: #fff;
  background: #102a43 !important;
}

/* QDrawer merender konten internal sendiri; :deep memastikan warna dan tinggi menembus scoped CSS. */
.module-drawer :deep(.module-drawer__content),
.module-drawer :deep(.q-drawer__content) {
  display: flex;
  height: 100%;
  overflow: hidden;
  flex-direction: column;
  background: #102a43 !important;
  color: #fff;
}

.module-drawer__brand {
  display: flex;
  min-height: 77px;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
  padding: 10px 22px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.11);
}

.module-drawer__brand img {
  width: 55px;
  height: 55px;
  object-fit: contain;
  filter: brightness(0) invert(1) grayscale(1) contrast(2.2);
}

.module-drawer__brand-copy {
  line-height: 1.18;
  white-space: nowrap;
}
.module-drawer__brand-copy strong {
  display: block;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 0.01em;
}
.module-drawer__brand-copy span {
  color: #dcecff;
  font-size: 0.76rem;
  font-weight: 600;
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

.module-drawer :deep(.q-item),
.module-drawer :deep(.q-expansion-item__container > .q-item) {
  min-height: 48px;
  margin: 2px 0;
  padding: 0 13px;
  border-radius: 9px;
  color: #f3f8ff;
  font-size: 0.92rem;
  font-weight: 600;
}

.module-drawer :deep(.q-item__section--avatar) {
  min-width: 40px;
  color: inherit;
}
.module-drawer :deep(.q-item:hover) {
  background: rgba(255, 255, 255, 0.075);
}
.module-drawer :deep(.menu-parent--active) {
  background: #195eaa;
  color: #fff;
  box-shadow: 0 7px 16px rgba(6, 27, 50, 0.2);
}
.module-drawer :deep(.module-navigation__expand-icon) {
  color: #fff;
}

.module-drawer :deep(.module-submenu) {
  min-height: 39px;
  margin: 2px 0 2px 10px;
  padding-left: 19px;
  color: #dbe8f7;
  font-size: 0.86rem;
  font-weight: 500;
}

.module-drawer :deep(.module-submenu .q-item__section--avatar) {
  min-width: 27px;
}
.module-drawer :deep(.submenu--active) {
  background: #2b78c8;
  color: #fff;
  font-weight: 700;
}

.module-drawer__home {
  width: calc(100% - 18px);
  min-height: 44px;
  flex: 0 0 auto;
  margin: 8px 9px 14px;
  color: #dbe8f7;
  border-top: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: 8px;
  text-align: left;
}

.module-drawer__surface {
  display: flex;
  height: 100%;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  background: #102a43;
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
  overflow: hidden;
  flex-direction: column;
  background: #102a43 !important;
  color: #fff;
}

.module-drawer__surface {
  display: flex;
  height: 100%;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  background: #102a43;
}

.module-drawer__content .q-item,
.module-drawer__content .q-expansion-item__container > .q-item {
  min-height: 48px;
  margin: 2px 0;
  padding: 0 13px;
  border-radius: 9px;
  color: #f3f8ff !important;
  font-size: 0.96rem;
  font-weight: 600;
}

.module-drawer__content .q-item__section--avatar {
  min-width: 40px;
}
.module-drawer__content .q-item__section,
.module-drawer__content .q-item .q-icon,
.module-drawer__content .q-expansion-item__toggle-icon {
  color: #f3f8ff !important;
}
.module-drawer__content .q-item:hover {
  background: rgba(255, 255, 255, 0.075);
}
.module-drawer__content .menu-parent--active {
  background: #195eaa !important;
  color: #fff !important;
  box-shadow: 0 7px 16px rgba(6, 27, 50, 0.2);
}
.module-drawer__content .module-navigation__expand-icon {
  color: #fff;
}
.module-drawer__content .module-submenu {
  min-height: 39px;
  margin: 2px 0 2px 10px;
  padding-left: 19px;
  color: #dbe8f7;
  font-size: 0.86rem;
  font-weight: 500;
}
.module-drawer__content .module-submenu .q-item__section--avatar {
  min-width: 27px;
}
.module-drawer__content .submenu--active {
  background: #2b78c8 !important;
  color: #fff !important;
  font-weight: 700;
}

.q-drawer--mini .module-drawer__brand {
  justify-content: center;
  padding: 10px 11px;
}

.q-drawer--mini .module-drawer__brand-copy,
.q-drawer--mini .q-item__section:not(.q-item__section--avatar),
.q-drawer--mini .q-expansion-item__toggle-icon,
.q-drawer--mini .q-expansion-item__content,
.q-drawer--mini .module-drawer__home .block {
  display: none !important;
}

.q-drawer--mini .module-drawer__home {
  width: calc(100% - 16px);
  margin: 8px;
  padding: 0;
}
</style>
