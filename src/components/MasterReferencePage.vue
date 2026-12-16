<template>
  <q-page class="master-ref-page">
    <div class="master-ref-container unik-page-container">
      <q-breadcrumbs class="master-ref-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Master" to="/menu/master" />
        <q-breadcrumbs-el :label="title" />
      </q-breadcrumbs>

      <div class="master-ref-header">
        <div>
          <h1>{{ title }}</h1>
          <p>{{ subtitle }}</p>
        </div>
        <q-btn
          color="primary"
          unelevated
          no-caps
          icon="add"
          :label="`Tambah ${shortTitle}`"
          @click="openForm()"
        />
      </div>

      <q-card flat bordered class="master-ref-card">
        <q-card-section class="master-ref-toolbar">
          <q-input
            v-model.trim="search"
            outlined
            dense
            clearable
            debounce="300"
            class="master-ref-search"
            label="Cari kode atau nama"
            @update:model-value="loadPage(1)"
          >
            <template #prepend><q-icon name="search" /></template>
          </q-input>

          <q-select
            v-model="statusFilter"
            outlined
            dense
            emit-value
            map-options
            :options="statusOptions"
            label="Status"
            class="master-ref-status"
            @update:model-value="loadPage(1)"
          />
        </q-card-section>

        <q-separator />

        <q-banner v-if="store.error" class="unik-alert-error q-ma-md" rounded>
          <template #avatar><q-icon name="error_outline" color="negative" /></template>
          {{ store.error }}
          <template #action>
            <q-btn flat no-caps color="negative" label="Coba Lagi" @click="loadPage()" />
          </template>
        </q-banner>

        <q-table
          flat
          row-key="id"
          :rows="store.items"
          :columns="columns"
          :loading="store.isLoading"
          hide-pagination
          :rows-per-page-options="[0]"
        >
          <template #body-cell-kode="props">
            <q-td :props="props">
              <span class="text-weight-bold text-primary">{{ props.row.kode }}</span>
            </q-td>
          </template>

          <template #body-cell-pegawais_count="props">
            <q-td :props="props">
              <q-badge
                :color="
                  (props.row.pegawais_count ?? 0) > 0 ? 'unik-action-soft' : 'unik-neutral-soft'
                "
                :text-color="(props.row.pegawais_count ?? 0) > 0 ? 'primary' : 'unik-text-muted'"
                class="q-px-sm q-py-xs"
              >
                {{ props.row.pegawais_count ?? 0 }} pegawai
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-is_active="props">
            <q-td :props="props">
              <q-badge
                :color="props.row.is_active ? 'positive' : 'unik-text-muted'"
                class="q-px-sm q-py-xs"
              >
                {{ props.row.is_active ? 'Aktif' : 'Nonaktif' }}
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="edit"
                aria-label="Ubah"
                @click="openForm(props.row)"
              >
                <q-tooltip>Ubah</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                :color="props.row.is_active ? 'warning' : 'positive'"
                :icon="props.row.is_active ? 'block' : 'check_circle'"
                :aria-label="props.row.is_active ? 'Nonaktifkan' : 'Aktifkan'"
                @click="confirmToggleStatus(props.row)"
              >
                <q-tooltip>{{ props.row.is_active ? 'Nonaktifkan' : 'Aktifkan' }}</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete_outline"
                aria-label="Hapus"
                :disable="(props.row.pegawais_count ?? 0) > 0"
                @click="confirmDelete(props.row)"
              >
                <q-tooltip>
                  {{
                    (props.row.pegawais_count ?? 0) > 0
                      ? 'Sudah digunakan pegawai, silakan nonaktifkan'
                      : 'Hapus'
                  }}
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #no-data>
            <div class="full-width column flex-center q-pa-xl text-unik-text-muted">
              <q-icon name="inbox" size="42px" color="unik-text-faint" class="q-mb-sm" />
              <div class="text-subtitle2">Belum ada data {{ shortTitle.toLowerCase() }}.</div>
              <div class="text-caption q-mt-xs">
                Klik tombol "Tambah {{ shortTitle }}" untuk menambahkan data baru.
              </div>
            </div>
          </template>
        </q-table>

        <q-separator v-if="store.pagination.lastPage > 1" />
        <div
          v-if="store.pagination.lastPage > 1"
          class="row items-center justify-between q-pa-md text-caption text-unik-text-muted"
        >
          <span>Total {{ store.pagination.total }} data</span>
          <q-pagination
            :model-value="store.pagination.page"
            :max="store.pagination.lastPage"
            :max-pages="6"
            boundary-numbers
            direction-links
            color="primary"
            @update:model-value="loadPage"
          />
        </div>
      </q-card>
    </div>

    <q-dialog v-model="dialog" persistent>
      <q-card class="unik-form-dialog">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6 text-weight-bold">
            {{ form.id ? 'Ubah' : 'Tambah' }} {{ shortTitle }}
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-separator />

        <q-form @submit.prevent="save">
          <q-card-section class="unik-form-body">
            <q-banner v-if="formError" class="unik-alert-error" rounded dense>
              {{ formError }}
            </q-banner>

            <q-input
              v-model.trim="form.kode"
              outlined
              label="Kode *"
              maxlength="50"
              :error="Boolean(fieldErrors.kode)"
              :error-message="fieldErrors.kode?.[0]"
            />

            <q-input
              v-model.trim="form.nama"
              outlined
              label="Nama *"
              maxlength="255"
              :error="Boolean(fieldErrors.nama)"
              :error-message="fieldErrors.nama?.[0]"
            />

            <q-toggle v-model="form.is_active" label="Status Aktif" color="primary" />
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-md">
            <q-btn flat no-caps label="Batal" v-close-popup />
            <q-btn
              type="submit"
              color="primary"
              unelevated
              no-caps
              label="Simpan"
              :loading="store.isSaving"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="confirmDialog.open">
      <q-card class="unik-confirm-dialog">
        <q-card-section class="text-h6 text-weight-bold">{{ confirmDialog.title }}</q-card-section>
        <q-card-section class="text-body2 text-unik-text-soft">{{
          confirmDialog.message
        }}</q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            :color="confirmDialog.color"
            unelevated
            no-caps
            :label="confirmDialog.actionLabel"
            :loading="confirmLoading"
            @click="executeConfirm"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { errorMessage, notifyErrorFrom, notifySuccess } from '@/utils/notify'

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: 'Kelola data referensi master kepegawaian klinik.' },
  store: { type: Object, required: true },
})

const search = ref('')
const statusFilter = ref(null)
const dialog = ref(false)
const formError = ref('')
const fieldErrors = ref({})
const confirmLoading = ref(false)

const form = reactive({
  id: null,
  kode: '',
  nama: '',
  is_active: true,
})

const confirmDialog = reactive({
  open: false,
  title: '',
  message: '',
  color: 'primary',
  actionLabel: 'Ya',
  handler: null,
})

const shortTitle = computed(() => props.title.replace(/^Master\s+/i, ''))

const statusOptions = [
  { label: 'Semua Status', value: null },
  { label: 'Aktif', value: true },
  { label: 'Nonaktif', value: false },
]

const columns = [
  { name: 'kode', label: 'Kode', field: 'kode', align: 'left', sortable: true },
  { name: 'nama', label: 'Nama', field: 'nama', align: 'left', sortable: true },
  { name: 'pegawais_count', label: 'Penggunaan', field: 'pegawais_count', align: 'center' },
  { name: 'is_active', label: 'Status', field: 'is_active', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'actions', align: 'right' },
]

function currentParams(page = props.store.pagination.page) {
  return {
    page,
    search: search.value,
    is_active: statusFilter.value,
  }
}

function loadPage(page = props.store.pagination.page) {
  props.store.fetchItems(currentParams(page))
}

function openForm(item = null) {
  formError.value = ''
  fieldErrors.value = {}
  Object.assign(
    form,
    item
      ? { id: item.id, kode: item.kode, nama: item.nama, is_active: Boolean(item.is_active) }
      : { id: null, kode: '', nama: '', is_active: true },
  )
  dialog.value = true
}

async function save() {
  formError.value = ''
  fieldErrors.value = {}

  try {
    await props.store.save({ ...form }, currentParams())
    dialog.value = false
    notifySuccess(`${shortTitle.value} berhasil disimpan.`)
  } catch (error) {
    const responseData = error?.response?.data
    fieldErrors.value = responseData?.errors ?? {}
    formError.value = errorMessage(error, 'Gagal menyimpan data.')
  }
}

function confirmToggleStatus(item) {
  const willDeactivate = item.is_active
  confirmDialog.title = willDeactivate
    ? `Nonaktifkan ${shortTitle.value}`
    : `Aktifkan ${shortTitle.value}`
  confirmDialog.message = willDeactivate
    ? `Data "${item.nama}" akan dinonaktifkan dan tidak muncul pada pilihan pegawai baru.`
    : `Data "${item.nama}" akan diaktifkan kembali.`
  confirmDialog.color = willDeactivate ? 'warning' : 'positive'
  confirmDialog.actionLabel = willDeactivate ? 'Nonaktifkan' : 'Aktifkan'
  confirmDialog.handler = async () => {
    await props.store.toggleStatus(item, currentParams())
    notifySuccess(
      `${shortTitle.value} berhasil ${willDeactivate ? 'dinonaktifkan' : 'diaktifkan'}.`,
    )
  }
  confirmDialog.open = true
}

function confirmDelete(item) {
  confirmDialog.title = `Hapus ${shortTitle.value}`
  confirmDialog.message = `Yakin ingin menghapus "${item.nama}" (${item.kode})?`
  confirmDialog.color = 'negative'
  confirmDialog.actionLabel = 'Hapus'
  confirmDialog.handler = async () => {
    await props.store.remove(item, currentParams())
    notifySuccess(`${shortTitle.value} berhasil dihapus.`)
  }
  confirmDialog.open = true
}

async function executeConfirm() {
  if (!confirmDialog.handler) return
  confirmLoading.value = true
  try {
    await confirmDialog.handler()
    confirmDialog.open = false
  } catch (error) {
    notifyErrorFrom(error, 'Aksi gagal diproses.')
  } finally {
    confirmLoading.value = false
  }
}

onMounted(() => loadPage(1))
</script>

<style scoped lang="scss">
.master-ref-page {
  background: var(--unik-bg);
}

.master-ref-container {
  // Jarak halaman diatur kelas global .unik-page-container.
}

.master-ref-breadcrumbs {
  margin-bottom: 14px;
  color: var(--unik-text-muted);
  font-size: 0.86rem;
  font-weight: 600;
}

.master-ref-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.master-ref-header h1 {
  margin: 0;
  color: var(--unik-text);
  font-size: 1.55rem;
  font-weight: 800;
  line-height: 1.2;
}

.master-ref-header p {
  margin: 4px 0 0;
  color: var(--unik-text-muted);
  font-size: 0.9rem;
}

.master-ref-card {
  border-color: var(--unik-border);
  border-radius: 14px;
  background: var(--unik-surface);
}

.master-ref-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.master-ref-search {
  min-width: 240px;
  flex: 1 1 280px;
  max-width: 420px;
}

.master-ref-status {
  width: 190px;
}

@media (max-width: 700px) {
  .master-ref-search {
    min-width: 0;
    flex-basis: 100%;
    max-width: none;
  }

  .master-ref-status {
    width: 100%;
  }
}
</style>
