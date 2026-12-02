<template><MasterReferencePage title="Master Jabatan" :store="store" /></template>
<script setup>
import MasterReferencePage from '@/components/MasterReferencePage.vue'
import { useJabatanStore } from '@/stores/master/jabatan'
const store = useJabatanStore()
</script>
