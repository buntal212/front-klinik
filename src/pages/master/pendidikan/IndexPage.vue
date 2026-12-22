<template><MasterReferencePage title="Master Pendidikan" :store="store" /></template>
<script setup>
import { defineAsyncComponent } from 'vue'
import { usePendidikanStore } from '@/stores/master/pendidikan'

const MasterReferencePage = defineAsyncComponent(
  () => import('@/components/MasterReferencePage.vue'),
)
const store = usePendidikanStore()
</script>
