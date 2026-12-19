<template>
  <q-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <q-card class="detail-pegawai-card unik-form-dialog unik-form-dialog--wide">
      <q-card-section class="row items-center justify-between">
        <div class="text-h6 text-weight-bold text-navy">Detail Pegawai</div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <div v-if="loading" class="row justify-center q-pa-xl">
        <q-spinner color="primary" size="38px" />
      </div>

      <q-card-section v-else-if="error" class="q-pa-lg">
        <q-banner class="unik-alert-error" rounded>
          {{ error }}
        </q-banner>
      </q-card-section>

      <q-card-section v-else-if="pegawai" class="detail-pegawai-body unik-form-body">
        <div class="detail-hero">
          <div class="row items-center q-col-gutter-md">
            <div class="col-auto">
              <q-avatar
                size="74px"
                color="unik-action-soft"
                text-color="primary"
                class="detail-avatar"
              >
                <img
                  v-if="pegawai.has_foto && pegawaiStore.photoUrls[pegawai.id]"
                  :src="pegawaiStore.photoUrls[pegawai.id]"
                  :alt="pegawai.nama_lengkap || pegawai.nama"
                />
                <span v-else class="text-h6 text-weight-bold">{{ initials(pegawai.nama) }}</span>
              </q-avatar>
            </div>
            <div class="col">
              <div class="row items-center q-gutter-sm">
                <span class="text-h6 text-weight-bold text-navy">
                  {{ pegawai.nama_lengkap || pegawai.nama }}
                </span>
                <q-badge :color="pegawai.is_active ? 'positive' : 'unik-text-muted'">
                  {{ pegawai.is_active ? 'Aktif' : 'Nonaktif' }}
                </q-badge>
              </div>
              <div class="text-body2 text-unik-text-muted q-mt-xs">
                Kode: <strong class="text-primary">{{ pegawai.kode_pegawai }}</strong>
                <span v-if="pegawai.nip"> • NIP: {{ pegawai.nip }}</span>
              </div>
            </div>
            <div class="col-12 col-sm-auto row q-gutter-sm">
              <q-btn
                outline
                no-caps
                color="primary"
                icon="edit"
                label="Ubah"
                @click="$emit('edit', pegawai)"
              />
              <q-btn
                outline
                no-caps
                :color="pegawai.is_active ? 'negative' : 'positive'"
                :icon="pegawai.is_active ? 'person_off' : 'person_add_alt_1'"
                :label="pegawai.is_active ? 'Nonaktifkan' : 'Aktifkan'"
                @click="$emit('toggle-status', pegawai)"
              />
            </div>
          </div>
        </div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-card flat bordered class="detail-section-card">
              <q-card-section>
                <div class="detail-section-title">Identitas Pribadi</div>
                <div class="detail-grid">
                  <span>NIK</span><strong>{{ pegawai.nik || '-' }}</strong>
                  <span>Jenis Kelamin</span>
                  <strong>
                    {{
                      pegawai.jenis_kelamin === 'L'
                        ? 'Laki-laki'
                        : pegawai.jenis_kelamin === 'P'
                          ? 'Perempuan'
                          : '-'
                    }}
                  </strong>
                  <span>Tempat, Tgl Lahir</span>
                  <strong>
                    {{
                      [pegawai.tempat_lahir, formatDate(pegawai.tanggal_lahir)]
                        .filter(Boolean)
                        .join(', ') || '-'
                    }}
                  </strong>
                  <span>Agama</span><strong>{{ pegawai.agama || '-' }}</strong>
                  <span>Status Pernikahan</span>
                  <strong>{{ pegawai.status_pernikahan || '-' }}</strong>
                </div>
              </q-card-section>
            </q-card>
          </div>

          <div class="col-12 col-md-6">
            <q-card flat bordered class="detail-section-card">
              <q-card-section>
                <div class="detail-section-title">Kontak &amp; Alamat</div>
                <div class="detail-grid">
                  <span>No. HP</span><strong>{{ pegawai.no_hp || '-' }}</strong> <span>Email</span
                  ><strong>{{ pegawai.email || '-' }}</strong> <span>Alamat</span
                  ><strong>{{ pegawai.alamat || '-' }}</strong>
                  <span>RT / RW</span>
                  <strong>
                    {{
                      pegawai.rt || pegawai.rw ? `${pegawai.rt || '-'} / ${pegawai.rw || '-'}` : '-'
                    }}
                  </strong>
                  <span>Wilayah</span>
                  <strong>
                    {{
                      [
                        pegawai.kelurahan,
                        pegawai.kecamatan,
                        pegawai.kabupaten,
                        pegawai.provinsi,
                        pegawai.kode_pos,
                      ]
                        .filter(Boolean)
                        .join(', ') || '-'
                    }}
                  </strong>
                </div>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <q-card flat bordered class="detail-section-card">
          <q-card-section>
            <div class="detail-section-title">Informasi Kepegawaian</div>
            <div class="row q-col-gutter-md q-mb-md">
              <div class="col-12 col-sm-3">
                <div class="text-caption text-unik-text-muted">Status Kepegawaian</div>
                <div class="text-weight-bold text-navy">
                  {{ pegawai.status_kepegawaian?.nama || '-' }}
                </div>
              </div>
              <div class="col-12 col-sm-3">
                <div class="text-caption text-unik-text-muted">Pendidikan</div>
                <div class="text-weight-bold text-navy">
                  {{ pegawai.pendidikan?.nama || '-' }}
                </div>
              </div>
              <div class="col-12 col-sm-3">
                <div class="text-caption text-unik-text-muted">Tanggal Masuk</div>
                <div class="text-weight-bold text-navy">
                  {{ formatDate(pegawai.tanggal_masuk) || '-' }}
                </div>
              </div>
              <div class="col-12 col-sm-3">
                <div class="text-caption text-unik-text-muted">Tanggal Keluar</div>
                <div class="text-weight-bold text-navy">
                  {{ formatDate(pegawai.tanggal_keluar) || '-' }}
                </div>
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-4">
                <div class="text-caption text-unik-text-muted q-mb-xs">Profesi</div>
                <div class="row q-gutter-xs">
                  <q-chip
                    v-for="item in pegawai.profesi"
                    :key="item.id"
                    dense
                    color="unik-positive-soft"
                    text-color="unik-positive-strong"
                  >
                    {{ item.nama }}
                  </q-chip>
                  <span v-if="!pegawai.profesi?.length" class="text-caption text-unik-text-muted"
                    >-</span
                  >
                </div>
              </div>
              <div class="col-12 col-md-4">
                <div class="text-caption text-unik-text-muted q-mb-xs">Jabatan</div>
                <div class="row q-gutter-xs">
                  <q-chip
                    v-for="item in pegawai.jabatan"
                    :key="item.id"
                    dense
                    color="unik-action-soft"
                    text-color="primary"
                  >
                    {{ item.nama }}
                  </q-chip>
                  <span v-if="!pegawai.jabatan?.length" class="text-caption text-unik-text-muted"
                    >-</span
                  >
                </div>
              </div>
              <div class="col-12 col-md-4">
                <div class="text-caption text-unik-text-muted q-mb-xs">Unit Kerja</div>
                <div class="row q-gutter-xs">
                  <q-chip
                    v-for="item in pegawai.unit_kerja"
                    :key="item.id"
                    dense
                    color="unik-neutral-soft"
                    text-color="unik-text-soft"
                  >
                    {{ item.nama }}
                  </q-chip>
                  <span v-if="!pegawai.unit_kerja?.length" class="text-caption text-unik-text-muted"
                    >-</span
                  >
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <DokumenPegawai
          :pegawai-id="pegawai.id"
          :initial-dokumen="pegawai.dokumen"
          @changed="$emit('dokumen-changed')"
        />
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { defineAsyncComponent, ref, watch } from 'vue'
import { usePegawaiStore } from '@/stores/master/pegawai'
import { errorMessage } from '@/utils/notify'

const DokumenPegawai = defineAsyncComponent(() => import('./DokumenPegawai.vue'))

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  pegawaiId: { type: Number, default: null },
})

defineEmits(['update:modelValue', 'edit', 'toggle-status', 'dokumen-changed'])

const pegawaiStore = usePegawaiStore()
const pegawai = ref(null)
const loading = ref(false)
const error = ref('')

function initials(name) {
  return String(name || 'P')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

function formatDate(dateString) {
  if (!dateString) return ''
  const parsed = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return dateString
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

async function loadDetail() {
  if (!props.pegawaiId) return
  loading.value = true
  error.value = ''
  try {
    pegawai.value = await pegawaiStore.fetchDetail(props.pegawaiId)
    if (pegawai.value?.has_foto) {
      pegawaiStore.fetchPhotoUrl(pegawai.value.id)
    }
  } catch (err) {
    error.value = errorMessage(err, 'Detail pegawai tidak dapat dimuat.')
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.modelValue, props.pegawaiId, pegawaiStore.selected],
  ([isOpen], prev) => {
    if (isOpen && (!prev || !prev[0] || prev[1] !== props.pegawaiId)) {
      loadDetail()
    } else if (isOpen && pegawaiStore.selected?.id === props.pegawaiId) {
      pegawai.value = pegawaiStore.selected
    }
  },
)
</script>

<style scoped lang="scss">
.detail-pegawai-body {
  --unik-form-gap: 24px;
  max-height: 78vh;
  overflow-y: auto;
}

.detail-hero {
  padding: 16px;
  border: 1px solid var(--unik-border);
  border-radius: 14px;
  background: var(--unik-surface-hover);
}

.detail-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-section-card {
  height: 100%;
  border-color: var(--unik-border);
  border-radius: 12px;
}

.detail-section-title {
  margin-bottom: 12px;
  color: var(--unik-text);
  font-size: 0.92rem;
  font-weight: 800;
}

.detail-grid {
  display: grid;
  grid-template-columns: 128px 1fr;
  gap: 8px 12px;
  font-size: 0.86rem;
}

.detail-grid span {
  color: var(--unik-text-muted);
}

.detail-grid strong {
  color: var(--unik-text);
  font-weight: 600;
  word-break: break-word;
}

.text-navy {
  color: var(--unik-text);
}
</style>
