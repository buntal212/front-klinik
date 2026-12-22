<template><MasterReferencePage title="Master Profesi" :store="store" /></template>
<script setup>
import { defineAsyncComponent } from 'vue'
import { useProfesiStore } from '@/stores/master/profesi'

const MasterReferencePage = defineAsyncComponent(
  () => import('@/components/MasterReferencePage.vue'),
)
const store = useProfesiStore()
</script>
