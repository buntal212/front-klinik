<template><MasterReferencePage title="Master Unit Kerja" :store="store" /></template>
<script setup>
import { defineAsyncComponent } from 'vue'
import { useUnitKerjaStore } from '@/stores/master/unitkerja'

const MasterReferencePage = defineAsyncComponent(
  () => import('@/components/MasterReferencePage.vue'),
)
const store = useUnitKerjaStore()
</script>
