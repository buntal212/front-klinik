<template><MasterReferencePage title="Master Pendidikan" :store="store" /></template>
<script setup>
import MasterReferencePage from '@/components/MasterReferencePage.vue'
import { usePendidikanStore } from '@/stores/master/pendidikan'
const store = usePendidikanStore()
</script>
