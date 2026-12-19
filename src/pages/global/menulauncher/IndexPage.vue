<template>
  <q-page class="module-menu-page">
    <div v-if="menuStore.isLoading" class="module-state">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else-if="!menu" class="module-state">
      <q-icon name="folder_off" color="primary" size="42px" />
      <h1>Modul tidak ditemukan</h1>
      <q-btn color="primary" unelevated no-caps label="Kembali ke Beranda" to="/" />
    </div>

    <main v-else class="module-content">
      <q-breadcrumbs class="module-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el :label="menu.nama" />
      </q-breadcrumbs>

      <section
        class="module-banner"
        :style="{ '--module-color': menu.warna || 'var(--unik-action)' }"
      >
        <div class="module-banner__accent" aria-hidden="true"></div>
        <div class="module-banner__photo-wash" aria-hidden="true"></div>
        <img class="module-banner__image" :src="receptionImage" alt="Interior Klinik U-NIK" />
        <div class="module-banner__body">
          <div class="module-banner__icon"><q-icon :name="menu.icon" size="44px" /></div>
          <div class="module-banner__copy">
            <h1>{{ menu.nama }}</h1>
            <p>{{ menu.deskripsi || `Akses layanan ${menu.nama}.` }}</p>
          </div>
        </div>
      </section>

      <section class="module-list" aria-labelledby="submenu-title">
        <h2 id="submenu-title">Daftar Submenu</h2>
        <div v-if="menu.submenus?.length" class="module-cards">
          <MenuCard
            v-for="(sub, index) in menu.submenus"
            :key="sub.kode"
            :item="sub"
            :color="menu.warna"
            :module-tone="submenuTones[index % submenuTones.length]"
            variant="module"
            :show-meta="false"
            @select="openSubmenu"
          />
        </div>
        <div v-else class="module-state module-state--compact">
          <q-icon name="inbox" size="36px" color="primary" />
          <p>Belum ada submenu aktif pada modul ini.</p>
        </div>
      </section>
    </main>
  </q-page>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted } from 'vue'
import { notifyUnavailable } from '@/utils/notify'
import { useRoute, useRouter } from 'vue-router'
import { useMenuStore } from '@/stores/global/menu'
import receptionImage from '@/assets/images/unik-specialist-reception-wall-sign.png'

const MenuCard = defineAsyncComponent(() => import('@/components/MenuCard.vue'))

const route = useRoute()
const router = useRouter()
const menuStore = useMenuStore()
const submenuTones = [
  'var(--unik-accent-green)',
  'var(--unik-accent-sky)',
  'var(--unik-accent-orange)',
  'var(--unik-accent-purple)',
]

const menu = computed(() => menuStore.menus.find((item) => item.kode === route.params.kode))

function openSubmenu(submenu) {
  const target = submenu.route ? router.resolve(submenu.route) : null
  const isAvailable =
    target &&
    target.matched.length &&
    !target.matched.some((item) => item.path.includes(':catchAll'))

  if (isAvailable) {
    router.push(submenu.route)
    return
  }

  notifyUnavailable()
}

onMounted(() => menuStore.fetchMenus())
</script>

<style lang="scss">
.module-menu-page {
  min-height: 100vh;
  background: var(--unik-bg);
}

.module-content {
  width: 100%;
  margin: 0;
  padding: 27px 28px 52px;
}

.module-breadcrumbs {
  margin: 0 0 18px;
  color: var(--unik-text-muted);
  font-size: 0.88rem;
  font-weight: 600;
}

.module-banner {
  position: relative;
  overflow: hidden;
  height: 174px;
  border: 1px solid var(--unik-border);
  border-radius: 17px;
  background: var(--unik-surface-alt);
}

.module-banner__accent {
  position: absolute;
  z-index: 0;
  top: -183px;
  right: 18%;
  width: 540px;
  height: 360px;
  border-radius: 0 0 0 62%;
  background: var(--unik-action-soft);
  transform: rotate(-13deg);
  opacity: 0.76;
  pointer-events: none;
}

.module-banner__photo-wash {
  position: absolute;
  z-index: 1;
  inset: 0 0 0 auto;
  width: min(31%, 440px);
  background: rgba(var(--unik-wash-rgb), 0.44);
  pointer-events: none;
}

.module-banner__image {
  position: absolute;
  z-index: 0;
  top: 0;
  right: 0;
  width: min(31%, 440px);
  height: 100%;
  object-fit: cover;
  object-position: 75% center;
  opacity: 0.63;
}

.module-banner__body {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  height: 100%;
  gap: 25px;
  padding: 28px 30px;
}

.module-banner__icon {
  display: grid;
  width: 84px;
  height: 84px;
  flex: 0 0 84px;
  place-items: center;
  border-radius: 19px;
  background: var(--module-color);
  box-shadow: 0 10px 18px color-mix(in srgb, var(--module-color) 24%, transparent);
  color: var(--unik-surface);
}

.module-banner__copy {
  max-width: 63%;
}
.module-banner h1 {
  margin: 0;
  color: var(--unik-text-strong);
  font-size: clamp(1.9rem, 2.3vw, 2.3rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.15;
}
.module-banner p {
  margin: 8px 0 0;
  color: var(--unik-text-soft);
  font-size: 1.06rem;
  font-weight: 500;
  line-height: 1.45;
}

.module-list {
  margin-top: 27px;
}
.module-list h2 {
  margin: 0 0 22px;
  color: var(--unik-text-strong);
  font-size: 1.52rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.module-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 23px;
}

.module-state {
  display: grid;
  min-height: 60vh;
  place-content: center;
  justify-items: center;
  gap: 14px;
  color: var(--unik-text-muted);
  text-align: center;
}
.module-state h1 {
  margin: 0;
  color: var(--unik-text);
  font-size: 1.35rem;
}
.module-state--compact {
  min-height: 160px;
}
.module-state p {
  margin: 0;
}

@media (max-width: 1023px) {
  .module-content {
    padding: 23px 24px 44px;
  }
  .module-banner__image {
    width: 35%;
  }
  .module-banner__photo-wash {
    width: 35%;
  }
}

@media (max-width: 700px) {
  .module-content {
    padding: 18px 15px 36px;
  }
  .module-breadcrumbs {
    margin-bottom: 13px;
    font-size: 0.79rem;
  }
  .module-banner {
    height: 150px;
    border-radius: 13px;
  }
  .module-banner__accent {
    top: -161px;
    right: -260px;
  }
  .module-banner__image {
    width: 38%;
    opacity: 0.25;
  }
  .module-banner__photo-wash {
    width: 38%;
  }
  .module-banner__body {
    gap: 15px;
    padding: 22px 19px;
  }
  .module-banner__icon {
    width: 62px;
    height: 62px;
    flex-basis: 62px;
    border-radius: 14px;
  }
  .module-banner__copy {
    max-width: calc(100% - 77px);
  }
  .module-banner h1 {
    font-size: 1.45rem;
  }
  .module-banner p {
    font-size: 0.88rem;
  }
  .module-list {
    margin-top: 23px;
  }
  .module-list h2 {
    margin-bottom: 16px;
    font-size: 1.25rem;
  }
  .module-cards {
    grid-template-columns: 1fr;
    gap: 14px;
  }
}
</style>
