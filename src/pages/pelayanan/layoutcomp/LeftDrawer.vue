<template>
  <q-list>
    <q-list-avatar>
      <q-avatar
        size="40px"
        color="primary"
        text-color="white"
        :icon="pasien?.jenis_kelamin === 'L' ? 'mdi-male' : 'mdi-female'"
      >
        {{ pasien?.nama?.substring(0, 2) || '' }}
      </q-avatar>
    </q-list-avatar>

    <q-list-header class="text-primary">{{ pasien?.nama || 'Pasien' }}</q-list-header>

    <q-list-section>
      <q-item clickable v-close-popup>
        <q-item-section title>No RM</q-item-section>
        <q-item-section>{{ pasien?.noreg || '-' }}</q-item-section>
      </q-item>
    </q-list-section>

    <q-list-section>
      <q-item clickable v-close-popup>
        <q-item-section title>Jenis Kasus</q-item-section>
        <q-item-section>{{ pasien?.kd_jeniskasus || '-' }}</q-item-section>
      </q-item>
    </q-list-section>

    <q-list-section>
      <q-item clickable v-close-popup>
        <q-item-section title>Dokter</q-item-section>
        <q-item-section>{{ pasien?.dokter || '-' }}</q-item-section>
      </q-item>
    </q-list-section>

    <q-list-section>
      <q-item clickable v-close-popup>
        <q-item-section title>Jaminan</q-item-section>
        <q-item-section>{{ pasien?.jaminan || '-' }}</q-item-section>
      </q-item>
    </q-list-section>

    <q-divider />

    <q-list-section>
      <q-item clickable v-close-popup>
        <q-item-section title>Riwayat</q-item-section>
        <q-item-section>Riwayat Pasien</q-item-section>
      </q-item>
    </q-list-section>

    <q-list-section>
      <q-item clickable v-close-popup>
        <q-item-section label>Aturan</q-item-section>
        <q-item-section>Tentukan aturan pelayanan</q-item-section>
      </q-item>
    </q-list-section>

    <q-separator class="q-my-sm" />

    <q-item-label header class="text-weight-bold text-grey-7">Menu Pelayanan</q-item-label>
    <q-item
      v-for="item in menus"
      :key="item.name"
      clickable
      v-ripple
      :active="menu?.name === item.name"
      active-class="bg-primary text-white"
      @click="emit('click-menu', item)"
    >
      <q-item-section avatar>
        <q-icon :name="item.icon || 'article'" />
      </q-item-section>
      <q-item-section>{{ item.label }}</q-item-section>
    </q-item>
  </q-list>
</template>

<script setup>
import { watch } from 'vue'

const emit = defineEmits(['click-menu', 'history-pasien', 'log-activity'])

const props = defineProps({
  pasien: {
    type: Object,
    default: null
  },
  menus: {
    type: Array,
    default: () => []
  },
  menu: {
    type: Object,
    default: null
  }
})

// Fetch history when pasien changes
watch(() => props.pasien?.noreg, (noreg) => {
  if (noreg) {
    // Kirim event ke parent untuk fetch riwayat
    // $emit('history-pasien', noreg)
  }
})
</script>

<style scoped>
q-list {
  height: calc(100vh - 100px);
  overflow-y: auto;
}
</style>