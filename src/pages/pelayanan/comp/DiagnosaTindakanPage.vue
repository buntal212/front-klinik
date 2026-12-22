<template>
  <q-form novalidate @submit.prevent="onSave">
    <q-card flat bordered class="unik-card">
      <q-card-section class="row items-center justify-between">
        <div class="row items-center q-gutter-sm">
          <q-icon name="medical_services" color="primary" size="24px" />
          <div>
            <div class="text-subtitle1 text-weight-bold">Diagnosa & Tindakan</div>
            <div class="text-caption text-unik-text-muted">
              Diagnosa ICD-10 (Condition) dan tindakan ICD-9-CM (Procedure)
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

      <q-card-section class="unik-form-body">
        <DiagnosisList
          :diagnoses="diagnoses"
          :diagnosa-options="diagnosaOptions"
          :readonly="readonly"
          :loading-options="loadingDiagnosa"
          @update="diagnoses = $event"
          @search-diagnosa="onSearchDiagnosa"
        />

        <q-separator />

        <ProcedureList
          :procedures="procedures"
          :tindakan-options="tindakanOptions"
          :tarif-options="tarifOptions"
          :readonly="readonly"
          @update="procedures = $event"
          @search-tindakan="onSearchTindakan"
          @search-tarif="onSearchTarif"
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
          label="Simpan Diagnosa & Tindakan"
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
import DiagnosisList from './DiagnosisList.vue'
import ProcedureList from './ProcedureList.vue'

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

const diagnoses = ref([])
const procedures = ref([])
const diagnosaOptions = ref([])
const tindakanOptions = ref([])
const tarifOptions = ref([])
const loadingDiagnosa = ref(false)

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
  const rawDiag = Array.isArray(visit?.diagnoses) ? visit.diagnoses : []
  diagnoses.value = rawDiag.map((d) => ({
    diagnosa_id: d.diagnosa_id,
    jenis: d.jenis || 'primer',
    status_kasus: d.status_kasus || 'baru',
    catatan: d.catatan || '',
  }))

  const savedDiagOpts = rawDiag
    .filter((d) => d.diagnosa_id)
    .map((d) => ({
      id: d.diagnosa_id,
      kode: d.kode_icd || d.kode || '',
      nama_id: d.nama_diagnosa || d.nama_id || '-',
    }))
  if (savedDiagOpts.length) {
    diagnosaOptions.value = mergeUniqueById(savedDiagOpts, diagnosaOptions.value)
  }

  const rawProc = Array.isArray(visit?.procedures) ? visit.procedures : []
  procedures.value = rawProc.map((p) => ({
    tindakan_id: p.tindakan_id,
    tarif_id: p.tarif_id || null,
    jumlah: Number(p.jumlah || 1),
    harga: Number(p.harga || 0),
    catatan: p.catatan || '',
  }))

  const savedProcOpts = rawProc
    .filter((p) => p.tindakan_id)
    .map((p) => ({
      id: p.tindakan_id,
      kode: p.kode_icd9 || p.kode || '',
      nama_id: p.nama_tindakan || p.nama_id || '-',
    }))
  if (savedProcOpts.length) {
    tindakanOptions.value = mergeUniqueById(savedProcOpts, tindakanOptions.value)
  }

  const savedTarifOpts = rawProc
    .filter((p) => p.tarif_id)
    .map((p) => ({
      id: p.tarif_id,
      nama_tarif: p.nama_tarif || `Tarif #${p.tarif_id}`,
      harga: Number(p.harga || 0),
    }))
  if (savedTarifOpts.length) {
    tarifOptions.value = mergeUniqueById(savedTarifOpts, tarifOptions.value)
  }
}

watch(() => props.visit, hydrateFromVisit, { immediate: true })

async function fetchMaster(endpoint, search = '') {
  const { data } = await api.get(endpoint, {
    params: {
      is_active: 1,
      per_page: 25,
      ...(search ? { search } : {}),
    },
  })
  return Array.isArray(data?.data) ? data.data : []
}

async function loadInitialOptions() {
  loadingDiagnosa.value = true
  try {
    const [diag, tind, trf] = await Promise.all([
      fetchMaster('/master/diagnosa'),
      fetchMaster('/master/tindakan'),
      fetchMaster('/master/tarif'),
    ])
    diagnosaOptions.value = mergeUniqueById(diagnosaOptions.value, diag)
    tindakanOptions.value = mergeUniqueById(tindakanOptions.value, tind)
    tarifOptions.value = mergeUniqueById(tarifOptions.value, trf)
  } catch (error) {
    notifyErrorFrom(error, 'Opsi master diagnosa/tindakan/tarif gagal dimuat.')
  } finally {
    loadingDiagnosa.value = false
  }
}

async function onSearchDiagnosa(val, update) {
  try {
    const rows = await fetchMaster('/master/diagnosa', val)
    update(() => {
      diagnosaOptions.value = mergeUniqueById(
        diagnosaOptions.value.filter((opt) =>
          diagnoses.value.some((d) => d.diagnosa_id === opt.id),
        ),
        rows,
      )
    })
  } catch {
    update(() => {})
  }
}

async function onSearchTindakan(val, update) {
  try {
    const rows = await fetchMaster('/master/tindakan', val)
    update(() => {
      tindakanOptions.value = mergeUniqueById(
        tindakanOptions.value.filter((opt) =>
          procedures.value.some((p) => p.tindakan_id === opt.id),
        ),
        rows,
      )
    })
  } catch {
    update(() => {})
  }
}

async function onSearchTarif(val, update) {
  try {
    const rows = await fetchMaster('/master/tarif', val)
    update(() => {
      tarifOptions.value = mergeUniqueById(
        tarifOptions.value.filter((opt) => procedures.value.some((p) => p.tarif_id === opt.id)),
        rows,
      )
    })
  } catch {
    update(() => {})
  }
}

async function onSave() {
  if (!props.visit?.id || props.readonly) return

  if (diagnoses.value.some((d) => !d.diagnosa_id)) {
    notifyError('Pilih diagnosa pada setiap baris atau hapus baris yang kosong.')
    return
  }
  if (procedures.value.some((p) => !p.tindakan_id)) {
    notifyError('Pilih tindakan pada setiap baris atau hapus baris yang kosong.')
    return
  }

  const payload = {
    diagnoses: diagnoses.value.map((d) => ({
      diagnosa_id: d.diagnosa_id,
      jenis: d.jenis || 'primer',
      status_kasus: d.status_kasus || 'baru',
      catatan: d.catatan || null,
    })),
    procedures: procedures.value.map((p) => ({
      tindakan_id: p.tindakan_id,
      tarif_id: p.tarif_id || null,
      jumlah: Number(p.jumlah || 1),
      harga: Number(p.harga || 0),
      catatan: p.catatan || null,
    })),
  }

  try {
    await pelayanan.saveDiagnosaTindakan(props.visit.id, payload)
    notifySuccess('Diagnosa & tindakan berhasil disimpan.')
  } catch (error) {
    notifyErrorFrom(error, 'Diagnosa & tindakan gagal disimpan.')
  }
}

onMounted(loadInitialOptions)
</script>
