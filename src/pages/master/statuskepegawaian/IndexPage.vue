<template><MasterReferencePage title="Master Status Kepegawaian" :store="store" /></template>
<script setup>
import MasterReferencePage from '@/components/MasterReferencePage.vue'
import { useStatusKepegawaianStore } from '@/stores/master/statuskepegawaian'
const store = useStatusKepegawaianStore()
</script>
