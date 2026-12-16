<template>
  <q-select
    :model-value="modelValue"
    :outlined="outlined"
    :dense="dense"
    :label="label"
    :disable="disable"
    :clearable="clearable"
    :loading="isLoading"
    :hint="hint"
    hide-bottom-space
    :options="mergedOptions"
    emit-value
    map-options
    option-value="kode"
    option-label="nama"
    use-input
    behavior="menu"
    fill-input
    hide-selected
    input-debounce="250"
    @filter="onFilter"
    @update:model-value="onSelect"
  >
    <template #option="scope">
      <q-item v-bind="scope.itemProps">
        <q-item-section>
          <q-item-label>{{ scope.opt.nama }}</q-item-label>
          <q-item-label v-if="parentCaption(scope.opt)" caption class="text-unik-text-muted">
            {{ parentCaption(scope.opt) }}
          </q-item-label>
        </q-item-section>
      </q-item>
    </template>

    <template #no-option>
      <q-item>
        <q-item-section class="text-unik-text-muted text-caption">
          {{ noOptionText }}
        </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRegistrasiKunjunganStore } from '@/stores/pendaftaran/registrasiKunjungan'

const props = defineProps({
  modelValue: { type: [String, Number], default: null },
  level: {
    type: String,
    required: true,
    validator: (val) => ['provinsi', 'kabupaten', 'kecamatan', 'kelurahan'].includes(val),
  },
  label: { type: String, required: true },
  parentParams: { type: Object, default: () => ({}) },
  selectedOption: { type: Object, default: null },
  disable: { type: Boolean, default: false },
  clearable: { type: Boolean, default: true },
  outlined: { type: Boolean, default: true },
  dense: { type: Boolean, default: false },
  hint: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'select-item'])

const store = useRegistrasiKunjunganStore()
const fetchedOptions = ref([])
const lastSelectedItem = ref(props.selectedOption)
const isLoading = ref(false)
const noOptionText = ref('Ketik minimal 2 karakter untuk mencari.')
let requestCounter = 0

watch(
  () => props.selectedOption,
  (next) => {
    lastSelectedItem.value = next
  },
)

watch(
  () => props.modelValue,
  (next) => {
    if (!next) {
      lastSelectedItem.value = null
      fetchedOptions.value = []
    }
  },
)

const mergedOptions = computed(() => {
  const list = [...fetchedOptions.value]
  const current = lastSelectedItem.value
  if (current && current.kode && !list.some((item) => item.kode === current.kode)) {
    list.unshift(current)
  }
  return list
})

function parentCaption(item) {
  if (!item) return ''
  if (props.level === 'kabupaten') {
    return item.provinsi?.nama ?? ''
  }
  if (props.level === 'kecamatan') {
    return [item.kabupaten?.nama, item.kabupaten?.provinsi?.nama].filter(Boolean).join(', ')
  }
  if (props.level === 'kelurahan') {
    return [item.kecamatan?.nama, item.kecamatan?.kabupaten?.nama, item.kecamatan?.provinsi?.nama]
      .filter(Boolean)
      .join(', ')
  }
  return ''
}

async function onFilter(val, update) {
  const needle = String(val ?? '').trim()
  if (needle.length < 2) {
    update(() => {
      fetchedOptions.value = []
      noOptionText.value = 'Ketik minimal 2 karakter untuk mencari.'
    })
    return
  }

  const token = ++requestCounter
  isLoading.value = true

  try {
    const items = await store.fetchRegion(props.level, {
      ...props.parentParams,
      search: needle,
    })

    if (token !== requestCounter) return

    update(() => {
      fetchedOptions.value = items
      noOptionText.value = items.length ? '' : 'Data tidak ditemukan.'
    })
  } catch {
    if (token !== requestCounter) return

    update(() => {
      fetchedOptions.value = []
      noOptionText.value = 'Gagal memuat data wilayah.'
    })
  } finally {
    if (token === requestCounter) {
      isLoading.value = false
    }
  }
}

function onSelect(code) {
  if (!code) {
    lastSelectedItem.value = null
    emit('update:modelValue', null)
    emit('select-item', null)
    return
  }

  const picked = mergedOptions.value.find((item) => item.kode === code) ?? null
  lastSelectedItem.value = picked
  emit('update:modelValue', code)
  emit('select-item', picked)
}
</script>
