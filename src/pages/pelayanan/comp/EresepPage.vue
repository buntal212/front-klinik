<template>
  <q-form novalidate @submit.prevent="onSave">
    <q-card flat bordered class="unik-card">
      <q-card-section class="row items-center justify-between">
        <div class="row items-center q-gutter-sm">
          <q-icon name="medication" color="primary" size="24px" />
          <div>
            <div class="text-subtitle1 text-weight-bold">E-Resep</div>
            <div class="text-caption text-unik-text-muted">
              Peresepan obat master KFA (MedicationRequest) dengan dosis, frekuensi, dan durasi
            </div>
          </div>
        </div>
        <q-badge
          v-if="readonly"
          color="unik-warning-soft"
          text-color="unik-warning-strong"
          label="Hanya Lihat"
        />
      </q-card-section>

      <q-separator />

      <q-banner
        v-if="readonly"
        dense
        class="bg-unik-warning-soft text-unik-warning-strong q-ma-md rounded-borders"
      >
        <template #avatar>
          <q-icon name="lock" />
        </template>
        Anda memiliki akses hanya lihat untuk menu ini.
      </q-banner>

      <q-card-section>
        <PrescriptionList
          :prescriptions="prescriptions"
          :obat-options="obatOptions"
          :readonly="readonly"
          @update="prescriptions = $event"
          @search-obat="onSearchObat"
        />
      </q-card-section>

      <q-separator v-if="!readonly" />

      <q-card-actions v-if="!readonly" align="right" class="q-pa-md">
        <q-btn
          type="submit"
          unelevated
          no-caps
          color="primary"
          icon="save"
          label="Simpan E-Resep"
          :loading="saving"
        />
      </q-card-actions>
    </q-card>
  </q-form>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { api } from '@/boot/axios'
import { usePelayananStore } from '@/stores/pelayanan/pelayanan'
import { notifyError, notifyErrorFrom, notifySuccess } from '@/utils/notify'
import PrescriptionList from './PrescriptionList.vue'

const props = defineProps({
  visit: {
    type: Object,
    default: null,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  saving: {
    type: Boolean,
    default: false,
  },
})

const pelayanan = usePelayananStore()

const prescriptions = ref([])
const obatOptions = ref([])

function mergeUniqueById(existing, incoming) {
  const map = new Map()
  for (const item of [...existing, ...incoming]) {
    if (item?.id != null) {
      map.set(item.id, item)
    }
  }
  return Array.from(map.values())
}

function hydrateFromVisit(visit) {
  const raw = Array.isArray(visit?.prescriptions) ? visit.prescriptions : []
  prescriptions.value = raw.map((rx) => ({
    obat_id: rx.obat_id,
    jenis_resep: rx.jenis_resep || 'non_racikan',
    dosis: rx.dosis || '',
    frekuensi: rx.frekuensi || '',
    durasi_hari: rx.durasi_hari ? Number(rx.durasi_hari) : null,
    rute_pemberian: rx.rute_pemberian || 'Oral',
    jumlah: Number(rx.jumlah || 1),
    aturan_pakai: rx.aturan_pakai || '',
    harga: Number(rx.harga || 0),
    catatan: rx.catatan || '',
  }))

  const savedOpts = raw
    .filter((rx) => rx.obat_id)
    .map((rx) => ({
      id: rx.obat_id,
      kode_kfa: rx.kode_kfa || '',
      nama_obat: rx.nama_obat || '-',
      satuan: rx.satuan || '',
      harga: Number(rx.harga || 0),
    }))
  if (savedOpts.length) {
    obatOptions.value = mergeUniqueById(savedOpts, obatOptions.value)
  }
}

watch(() => props.visit, hydrateFromVisit, { immediate: true })

async function fetchObat(search = '') {
  const { data } = await api.get('/master/obat', {
    params: {
      is_active: 1,
      per_page: 25,
      ...(search ? { search } : {}),
    },
  })
  return Array.isArray(data?.data) ? data.data : []
}

async function loadInitialObat() {
  try {
    const rows = await fetchObat()
    obatOptions.value = mergeUniqueById(obatOptions.value, rows)
  } catch (error) {
    notifyErrorFrom(error, 'Opsi master obat gagal dimuat.')
  }
}

async function onSearchObat(val, update) {
  try {
    const rows = await fetchObat(val)
    update(() => {
      obatOptions.value = mergeUniqueById(
        obatOptions.value.filter((opt) => prescriptions.value.some((rx) => rx.obat_id === opt.id)),
        rows,
      )
    })
  } catch {
    update(() => {})
  }
}

async function onSave() {
  if (!props.visit?.id || props.readonly) return

  if (prescriptions.value.some((rx) => !rx.obat_id)) {
    notifyError('Pilih obat pada setiap baris resep atau hapus baris yang kosong.')
    return
  }
  if (prescriptions.value.some((rx) => Number(rx.jumlah || 0) < 1)) {
    notifyError('Jumlah obat minimal 1 pada setiap baris resep.')
    return
  }
  if (prescriptions.value.some((rx) => !String(rx.aturan_pakai || '').trim())) {
    notifyError('Aturan pakai wajib diisi pada setiap baris resep.')
    return
  }

  const payload = {
    prescriptions: prescriptions.value.map((rx) => ({
      obat_id: rx.obat_id,
      jenis_resep: rx.jenis_resep || 'non_racikan',
      dosis: rx.dosis || null,
      frekuensi: rx.frekuensi || null,
      durasi_hari: rx.durasi_hari ? Number(rx.durasi_hari) : null,
      rute_pemberian: rx.rute_pemberian || null,
      jumlah: Number(rx.jumlah || 1),
      aturan_pakai: String(rx.aturan_pakai || '').trim(),
      catatan: rx.catatan || null,
      harga: Number(rx.harga || 0),
    })),
  }

  try {
    await pelayanan.saveResep(props.visit.id, payload)
    notifySuccess('E-Resep berhasil disimpan.')
  } catch (error) {
    notifyErrorFrom(error, 'E-Resep gagal disimpan.')
  }
}

onMounted(loadInitialObat)
</script>
