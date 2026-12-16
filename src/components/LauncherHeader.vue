<template>
  <header class="launcher-header">
    <div class="launcher-header__inner">
      <router-link class="launcher-brand" to="/" aria-label="U-NIK Beranda">
        <img :src="unikLogo" alt="U-NIK Sistem Informasi Klinik" />
      </router-link>

      <nav class="launcher-nav" aria-label="Navigasi utama">
        <q-btn flat no-caps label="Beranda" to="/" class="launcher-nav__active" />
        <q-btn flat no-caps label="Dashboard" @click="$emit('open-dashboard')" />
      </nav>

      <div class="launcher-header__actions">
        <q-btn
          flat
          round
          dense
          icon="notifications_none"
          aria-label="Notifikasi"
          @click="$emit('notify-unavailable')"
        >
          <q-badge floating color="negative" rounded>2</q-badge>
        </q-btn>
        <q-btn
          flat
          round
          dense
          icon="help_outline"
          aria-label="Bantuan"
          @click="$emit('notify-unavailable')"
        />
        <q-separator vertical inset class="launcher-header__separator" />
        <div class="clinic-identity">
          <q-icon name="local_hospital" size="19px" />
          <span>Klinik Spesialis U-NIK</span>
        </div>
        <q-btn flat no-caps class="profile-button" aria-label="Menu profil pengguna">
          <q-avatar color="primary" text-color="white" size="34px">
            {{ userInitial }}
          </q-avatar>
          <span class="profile-button__copy">
            <strong>{{ user?.name ?? 'Pengguna U-NIK' }}</strong>
            <small>{{ user?.username ? `@${user.username}` : 'Profil pengguna' }}</small>
          </span>
          <q-icon name="expand_more" size="18px" />
          <q-menu anchor="bottom right" self="top right" auto-close>
            <q-list style="min-width: 196px">
              <q-item>
                <q-item-section>
                  <q-item-label class="text-weight-bold">{{
                    user?.name ?? 'Pengguna U-NIK'
                  }}</q-item-label>
                  <q-item-label caption>{{
                    user?.username ? `@${user.username}` : ''
                  }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup @click="$emit('logout')">
                <q-item-section avatar>
                  <q-icon name="logout" color="negative" size="20px" />
                </q-item-section>
                <q-item-section class="text-negative text-weight-medium">Keluar</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import unikLogo from '@/assets/images/logo_unik_512px.png'

const props = defineProps({
  user: {
    type: Object,
    default: null,
  },
})

defineEmits(['open-dashboard', 'notify-unavailable', 'logout'])

const userInitial = computed(() => (props.user?.name ?? 'U').charAt(0).toUpperCase())
</script>

<style scoped lang="scss">
.launcher-header {
  position: sticky;
  z-index: 10;
  top: 0;
  border-bottom: 1px solid var(--unik-border);
  background: var(--unik-surface);
}

.launcher-header__inner {
  display: flex;
  width: min(100% - 48px, 1360px);
  min-height: 70px;
  align-items: center;
  gap: 28px;
  margin: 0 auto;
}

.launcher-brand {
  display: block;
  width: 148px;
  flex: 0 0 auto;
}

.launcher-brand img {
  display: block;
  width: 100%;
  height: auto;
}

.launcher-nav {
  display: flex;
  align-self: stretch;
  align-items: center;
  gap: 4px;
}

.launcher-nav :deep(.q-btn) {
  height: 70px;
  color: var(--unik-text-muted);
  font-size: 0.88rem;
  font-weight: 600;
}

.launcher-nav .launcher-nav__active {
  color: var(--unik-action);
}

.launcher-nav .launcher-nav__active::after {
  position: absolute;
  right: 12px;
  bottom: 0;
  left: 12px;
  height: 3px;
  border-radius: 3px 3px 0 0;
  background: var(--unik-action);
  content: '';
}

.launcher-header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.launcher-header__separator {
  height: 30px;
  margin: 0 7px;
}

.clinic-identity {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--unik-text-muted);
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
}

.clinic-identity .q-icon {
  color: var(--unik-action);
}

.profile-button {
  gap: 8px;
  padding: 4px 2px 4px 7px;
  color: var(--unik-text);
}

.profile-button__copy {
  display: grid;
  max-width: 132px;
  text-align: left;
}

.profile-button__copy strong,
.profile-button__copy small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-button__copy strong {
  font-size: 0.78rem;
}

.profile-button__copy small {
  margin-top: 2px;
  color: var(--unik-text-muted);
  font-size: 0.67rem;
}

@media (max-width: 1180px) {
  .launcher-header__inner {
    width: min(100% - 40px, 1100px);
  }

  .clinic-identity {
    display: none;
  }
}

@media (max-width: 850px) {
  .launcher-header__inner {
    gap: 16px;
  }

  .launcher-nav,
  .launcher-header__separator,
  .profile-button__copy,
  .profile-button > .q-icon {
    display: none;
  }
}

@media (max-width: 600px) {
  .launcher-header__inner {
    width: min(100% - 28px, 520px);
    min-height: 62px;
  }

  .launcher-brand {
    width: 128px;
  }

  .launcher-header__actions {
    gap: 2px;
  }
}
</style>
