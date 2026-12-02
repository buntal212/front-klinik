<template><MasterReferencePage title="Master Unit Kerja" :store="store" /></template>
<script setup>
import MasterReferencePage from '@/components/MasterReferencePage.vue'
import { useUnitKerjaStore } from '@/stores/master/unitkerja'
const store = useUnitKerjaStore()
</script>
