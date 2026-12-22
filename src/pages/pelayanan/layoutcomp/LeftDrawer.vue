<template>
  <div class="column full-height bg-unik-surface">
    <div class="q-pa-md bg-unik-surface-alt">
      <div class="row items-center no-wrap q-gutter-x-sm">
        <q-avatar size="40px" color="primary" text-color="white" icon="person" />
        <div class="col ellipsis">
          <div class="text-subtitle2 text-weight-bold text-unik-text ellipsis">
            {{ visit?.patient_full_name || visit?.patient_name || 'Pasien' }}
          </div>
          <div class="text-caption text-unik-text-muted ellipsis">
            RM: {{ visit?.medical_record_number || '-' }}
          </div>
        </div>
      </div>

      <q-separator class="q-my-sm" />

      <div class="column q-gutter-y-xs text-caption">
        <div class="row justify-between no-wrap">
          <span class="text-unik-text-muted">No. Reg</span>
          <span class="text-weight-medium text-right">{{ visit?.visit_number || '-' }}</span>
        </div>
        <div class="row justify-between no-wrap">
          <span class="text-unik-text-muted">Usia / JK</span>
          <span class="text-weight-medium text-right">
            {{ visit?.age_label || '-' }} / {{ genderLabel }}
          </span>
        </div>
        <div class="row justify-between no-wrap">
          <span class="text-unik-text-muted">Poli</span>
          <span class="text-weight-medium text-right ellipsis q-pl-sm">
            {{ visit?.poli?.nama_poli || '-' }}
          </span>
        </div>
        <div class="row justify-between no-wrap">
          <span class="text-unik-text-muted">Dokter</span>
          <span class="text-weight-medium text-right ellipsis q-pl-sm">
            {{ visit?.practitioner?.name || '-' }}
          </span>
        </div>
        <div class="row justify-between no-wrap">
          <span class="text-unik-text-muted">Penjamin</span>
          <span class="text-weight-medium text-right ellipsis q-pl-sm">
            {{ visit?.payer?.nama_sistem_bayar || visit?.insurance_type || '-' }}
          </span>
        </div>
      </div>

      <q-btn
        outline
        dense
        no-caps
        size="sm"
        color="primary"
        icon="badge"
        label="Detail & Identitas Pasien"
        class="full-width q-mt-sm"
        @click="emit('history-pasien')"
      />
    </div>

    <q-separator />

    <q-scroll-area class="col">
      <q-list padding>
        <q-item-label header class="text-weight-bold text-unik-text-muted">
          Menu Pelayanan
        </q-item-label>

        <q-item
          v-for="item in menus"
          :key="item.name"
          clickable
          v-ripple
          :active="activeMenu?.name === item.name"
          active-class="bg-primary text-white rounded-borders"
          class="q-mx-xs q-mb-xs rounded-borders"
          @click="emit('click-menu', item)"
        >
          <q-item-section avatar style="min-width: 36px">
            <q-icon :name="item.icon" size="20px" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-body2">{{ item.label }}</q-item-label>
          </q-item-section>
          <q-item-section v-if="isMenuReadOnly(item)" side>
            <q-icon
              name="lock"
              size="16px"
              :color="activeMenu?.name === item.name ? 'white' : 'unik-text-muted'"
            >
              <q-tooltip>Mode hanya lihat</q-tooltip>
            </q-icon>
          </q-item-section>
        </q-item>
      </q-list>
    </q-scroll-area>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  visit: {
    type: Object,
    default: null,
  },
  menus: {
    type: Array,
    default: () => [],
  },
  activeMenu: {
    type: Object,
    default: null,
  },
  isMenuReadOnly: {
    type: Function,
    default: () => false,
  },
})

const emit = defineEmits(['click-menu', 'history-pasien'])

const genderLabel = computed(() => {
  const g = props.visit?.patient_gender
  if (g === 'L' || g === 'male') return 'L'
  if (g === 'P' || g === 'female') return 'P'
  return g || '-'
})
</script>
