<template><MasterReferencePage title="Master Status Kepegawaian" :store="store" /></template>
<script setup>
import { defineAsyncComponent } from 'vue'
import { useStatusKepegawaianStore } from '@/stores/master/statuskepegawaian'

const MasterReferencePage = defineAsyncComponent(
  () => import('@/components/MasterReferencePage.vue'),
)
const store = useStatusKepegawaianStore()
</script>
