<template>
  <q-input
    :model-value="displayValue"
    :outlined="outlined"
    :dense="dense"
    :label="label"
    :hint="hint"
    :disable="disable"
    :readonly="readonly"
    :clearable="clearable && !disable && !readonly"
    :error="error"
    :error-message="errorMessage"
    :rules="mergedRules"
    hide-bottom-space
    mask="##/##/####"
    placeholder="dd/mm/yyyy"
    inputmode="numeric"
    @update:model-value="onTextInput"
    @blur="onBlur"
  >
    <template #append>
      <q-icon
        name="event"
        :class="
          disable || readonly ? 'text-unik-text-faint' : 'cursor-pointer text-unik-text-muted'
        "
      >
        <q-popup-proxy
          v-if="!disable && !readonly"
          ref="popupRef"
          cover
          :breakpoint="700"
          transition-show="scale"
          transition-hide="scale"
        >
          <q-date
            :model-value="isoValue"
            mask="YYYY-MM-DD"
            color="primary"
            today-btn
            @update:model-value="onDatePick"
          >
            <div class="row items-center justify-end">
              <q-btn v-close-popup flat no-caps color="primary" label="Tutup" />
            </div>
          </q-date>
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '' },
  hint: { type: String, default: '' },
  outlined: { type: Boolean, default: true },
  dense: { type: Boolean, default: false },
  disable: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
  clearable: { type: Boolean, default: false },
  error: { type: Boolean, default: false },
  errorMessage: { type: String, default: '' },
  rules: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:modelValue'])

const popupRef = ref(null)
const displayValue = ref(toDisplay(props.modelValue))

const isoValue = computed(() => {
  const val = String(props.modelValue ?? '').trim()
  return /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : ''
})

const mergedRules = computed(() => [
  (val) => {
    const text = String(val ?? '').trim()
    if (!text) return true
    return parseDisplayToIso(text) !== null || 'Tanggal tidak valid (gunakan dd/mm/yyyy).'
  },
  ...props.rules,
])

watch(
  () => props.modelValue,
  (next) => {
    const formatted = toDisplay(next)
    if (formatted !== displayValue.value) {
      displayValue.value = formatted
    }
  },
)

function toDisplay(iso) {
  const val = String(iso ?? '').trim()
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val)
  if (!match) return ''
  return `${match[3]}/${match[2]}/${match[1]}`
}

function parseDisplayToIso(text) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(text ?? '').trim())
  if (!match) return null

  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
    return null
  }

  const candidate = new Date(Date.UTC(year, month - 1, day))
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    return null
  }

  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function onTextInput(val) {
  const text = String(val ?? '')
  displayValue.value = text

  if (!text.trim()) {
    emit('update:modelValue', '')
    return
  }

  const iso = parseDisplayToIso(text)
  if (iso) {
    emit('update:modelValue', iso)
  }
}

function onDatePick(val) {
  const iso = String(val ?? '').trim()
  displayValue.value = toDisplay(iso)
  emit('update:modelValue', iso)
  popupRef.value?.hide()
}

function onBlur() {
  const text = String(displayValue.value ?? '').trim()
  if (!text) return
  if (!parseDisplayToIso(text) && isoValue.value) {
    displayValue.value = toDisplay(isoValue.value)
  }
}
</script>
