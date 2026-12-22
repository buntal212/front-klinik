<template><MasterReferencePage title="Master Jabatan" :store="store" /></template>
<script setup>
import { defineAsyncComponent } from 'vue'
import { useJabatanStore } from '@/stores/master/jabatan'

const MasterReferencePage = defineAsyncComponent(
  () => import('@/components/MasterReferencePage.vue'),
)
const store = useJabatanStore()
</script>
