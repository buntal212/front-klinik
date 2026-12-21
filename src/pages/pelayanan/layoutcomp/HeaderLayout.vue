<template>
  <q-toolbar elevated class="bg-primary q-px-md q-py-sm">
    <q-toolbar-title>
      <q-avatar size="24px" color="primary" text-color="white" icon="mdi-account-circle" />
      <span class="ml-2">{{ pasien?.nama || 'Pasien' }}</span>
    </q-toolbar-title>

    <q-toolbar-side-content>
      <q-btn
        flat
        round
        dense
        size="sm"
        icon="menu"
        @click="drawer = !drawer"
        color="white"
      />
    </q-toolbar-side-content>

    <q-btn
      flat
      round
      dense
      size="sm"
      icon="save"
      @click="toggleSimpan"
      color="white"
      v-if="!isReadOnlyUser && canSave"
      :tooltip="$q.lang.label.save"
    />
    <q-btn
      flat
      round
      dense
      size="sm"
      icon="close"
      @click="onClose"
      color="white"
    />
  </q-toolbar>
</template>

<script setup>
import { computed, defineEmits, ref } from 'vue'

const props = defineProps({
  pasien: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close'])

const drawer = ref(false)

// Derived from parent store - isReadOnlyUser provided via provide/inject or computed
const isReadOnlyUser = computed(() => {
  // Default: false jika pasien ada dan user nakes valid
  if (!props.pasien) return false
  return false
})

const canSave = computed(() => {
  // Cek role user
  return true
})

function toggleSimpan() {
  emit('toggle-save')
}

function onClose() {
  emit('close')
}
</script>

<style scoped>
</style>