<template><MasterReferencePage title="Master Profesi" :store="store" /></template>
<script setup>
import MasterReferencePage from '@/components/MasterReferencePage.vue'
import { useProfesiStore } from '@/stores/master/profesi'
const store = useProfesiStore()
</script>
