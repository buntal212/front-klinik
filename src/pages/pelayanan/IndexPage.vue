<template>
  <q-page class="pelayanan-page">
    <div class="unik-page-container">
      <q-breadcrumbs class="pelayanan-breadcrumbs" active-color="primary">
        <q-breadcrumbs-el label="Beranda" icon="home" to="/" />
        <q-breadcrumbs-el label="Pelayanan" />
        <q-breadcrumbs-el label="Daftar Kunjungan" />
      </q-breadcrumbs>

      <div class="page-header">
        <div>
          <h1 class="unik-page-title">Daftar Kunjungan Pelayanan</h1>
          <p class="unik-page-subtitle">
            Kelola pemeriksaan, diagnosis, prosedur, dan resep untuk setiap kunjungan pasien.
          </p>
        </div>
      </div>

      <div class="row q-col-gutter-md q-mb-lg">
        <div v-for="card in summaryCards" :key="card.label" class="col-12 col-sm-4">
          <q-card flat bordered class="unik-card">
            <q-card-section class="row items-center justify-between no-wrap">
              <div>
                <div class="summary-label">{{ card.label }}</div>
                <div class="summary-value">{{ card.value ?? 0 }}</div>
              </div>
              <div class="summary-icon" :class="card.toneClass">
                <q-icon :name="card.icon" size="24px" />
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-card flat bordered class="unik-card q-mb-md">
        <q-card-section class="row q-col-gutter-md items-center">
          <div class="col-12 col-md-4">
            <q-input
              v-model.trim="filters.search"
              outlined
              dense
              clearable
              debounce="300"
              label="Cari No. Kunjungan, No. RM, atau nama"
              @update:model-value="loadPage(1)"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <DateInput
              v-model="filters.visit_date_from"
              dense
              clearable
              label="Dari Tanggal"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <DateInput
              v-model="filters.visit_date_to"
              dense
              clearable
              label="Sampai Tanggal"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <q-select
              v-model="filters.poli_id"
              outlined
              dense
              clearable
              emit-value
              map-options
              option-value="id"
              option-label="nama_poli"
              :options="poliOptions"
              label="Poli"
              @update:model-value="loadPage(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <q-select
              v-model="filters.encounter_status"
              outlined
              dense
              clearable
              emit-value
              map-options
              :options="statusFilterOptions"
              label="Status Pelayanan"
              @update:model-value="loadPage(1)"
            />
          </div>
        </q-card-section>
      </q-card>

      <q-card flat bordered class="unik-card">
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
          :pagination="store.pagination"
          hide-pagination
          :rows-per-page-options="[0]"
        >
          <template #body-cell-visit_number="props">
            <q-td :props="props">
              <div class="text-weight-bold text-primary">{{ props.row.visit_number }}</div>
              <div class="text-caption text-unik-text-muted">
                {{ formatDate(props.row.visit_date) }} · {{ props.row.registration_time }}
              </div>
            </q-td>
          </template>

          <template #body-cell-patient="props">
            <q-td :props="props">
              <div class="text-weight-bold text-unik-text">{{ props.row.patient_name }}</div>
              <div class="text-caption text-unik-text-muted">
                RM {{ props.row.medical_record_number || '—' }} · {{ props.row.age_label || '—' }}
              </div>
            </q-td>
          </template>

          <template #body-cell-poli="props">
            <q-td :props="props">
              <div class="text-weight-medium">{{ props.row.poli?.nama_poli || '—' }}</div>
              <div class="text-caption text-unik-text-muted">
                {{ props.row.practitioner?.name || '—' }}
              </div>
            </q-td>
          </template>

          <template #body-cell-payer="props">
            <q-td :props="props">
              <div>{{ props.row.payer?.nama_sistem_bayar || '—' }}</div>
              <div class="text-caption text-unik-text-muted">
                {{ props.row.payer?.jenis || '' }}
              </div>
            </q-td>
          </template>

          <template #body-cell-encounter_status="props">
            <q-td :props="props">
              <q-badge
                :color="statusColor(props.row.encounter_status)"
                class="q-px-sm q-py-xs"
              >
                {{ statusLabel(props.row.encounter_status) }}
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="visibility"
                aria-label="Detail kunjungan"
                @click="openDetail(props.row)"
              >
                <q-tooltip>Lihat Detail</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="medical_services"
                aria-label="Pemeriksaan"
                @click="openExamination(props.row)"
              >
                <q-tooltip>Pemeriksaan</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #no-data>
            <div class="full-width column flex-center q-pa-xl text-unik-text-muted">
              <q-icon name="medical_services" size="42px" color="unik-text-faint" class="q-mb-sm" />
              <div class="text-subtitle2">Belum ada kunjungan pelayanan ditemukan.</div>
              <div class="text-caption q-mt-xs">
                Sesuaikan filter pencarian.
              </div>
            </div>
          </template>
        </q-table>

        <q-separator v-if="store.pagination.lastPage > 1" />
        <div
          v-if="store.pagination.lastPage > 1"
          class="row items-center justify-between q-pa-md text-caption text-unik-text-muted"
        >
          <span>Total {{ store.pagination.total }} kunjungan</span>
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

    <q-dialog v-model="detailOpen">
      <q-card class="unik-form-dialog unik-form-dialog--wide">
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-h6 text-weight-bold text-unik-text">Detail Kunjungan</div>
            <div v-if="detailData" class="text-caption text-unik-text-muted">
              {{ detailData.visit_number }} · {{ formatDate(detailData.visit_date) }}
              {{ detailData.registration_time }}
            </div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-separator />

        <div v-if="detailLoading" class="row justify-center q-pa-xl">
          <q-spinner color="primary" size="36px" />
        </div>

        <q-card-section v-else-if="detailError">
          <q-banner class="unik-alert-error" rounded>{{ detailError }}</q-banner>
        </q-card-section>

        <q-card-section v-else-if="detailData" class="detail-body unik-form-body">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Layanan & Penjamin</div>
                  <dl class="detail-grid">
                    <dt>Poli Tujuan</dt>
                    <dd>{{ detailData.poli?.nama_poli || '—' }}</dd>
                    <dt>Dokter</dt>
                    <dd>{{ detailData.practitioner?.name || '—' }}</dd>
                    <dt>Jenis Kunjungan</dt>
                    <dd>{{ visitTypeLabel(detailData.visit_type) }}</dd>
                    <dt>Cara Kunjungan</dt>
                    <dd>{{ visitMethodLabel(detailData.visit_method) }}</dd>
                    <dt>Penjamin</dt>
                    <dd>{{ detailData.payer?.nama_sistem_bayar || '—' }}</dd>
                    <dt>No. Kartu</dt>
                    <dd>{{ detailData.insurance_number || '—' }}</dd>
                    <dt>No. Rujukan</dt>
                    <dd>{{ detailData.referral_number || '—' }}</dd>
                  </dl>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-12 col-md-6">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Snapshot Pasien Saat Kunjungan</div>
                  <dl class="detail-grid">
                    <dt>No. RM</dt>
                    <dd>{{ detailData.medical_record_number || '—' }}</dd>
                    <dt>Nama</dt>
                    <dd>{{ detailData.patient_name }}</dd>
                    <dt>NIK</dt>
                    <dd>{{ detailData.patient_nik_masked || '—' }}</dd>
                    <dt>Umur Kunjungan</dt>
                    <dd>{{ detailData.age_label || '—' }}</dd>
                    <dt>Telepon</dt>
                    <dd>{{ detailData.patient_phone || '—' }}</dd>
                    <dt>Alamat</dt>
                    <dd>{{ detailData.patient_address || '—' }}</dd>
                    <dt>Keluhan Awal</dt>
                    <dd>{{ detailData.chief_complaint || '—' }}</dd>
                  </dl>
                </q-card-section>
              </q-card>
            </div>
          </div>

          <div class="row q-col-gutter-md q-mt-md">
            <div class="col-12">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Pemeriksaan</div>
                  <div v-if="!detailData.examination" class="text-unik-text-muted">
                    Belum ada data pemeriksaan.
                  </div>
                  <div v-else class="examination-detail">
                    <div class="examination-row">
                      <div class="examination-label">Tanda Vital</div>
                      <div class="examination-value">
                        <span v-if="detailData.examination.vital_signs?.systolic">
                          TD: {{ detailData.examination.vital_signs.systolic }}/{{ detailData.examination.vital_signs.diastolic }}
                          mmHg
                        </span>
                        <span v-if="detailData.examination.vital_signs?.heart_rate" class="q-ml-md">
                          Nadi: {{ detailData.examination.vital_signs.heart_rate }}x/menit
                        </span>
                        <span v-if="detailData.examination.vital_signs?.temperature" class="q-ml-md">
                          Suhu: {{ detailData.examination.vital_signs.temperature }}°C
                        </span>
                        <span v-if="detailData.examination.vital_signs?.respiratory_rate" class="q-ml-md">
                          RR: {{ detailData.examination.vital_signs.respiratory_rate }}x/menit
                        </span>
                        <span v-if="detailData.examination.vital_signs?.spo2" class="q-ml-md">
                          SpO2: {{ detailData.examination.vital_signs.spo2 }}%
                        </span>
                        <span v-if="detailData.examination.vital_signs?.weight" class="q-ml-md">
                          BB: {{ detailData.examination.vital_signs.weight }} kg
                        </span>
                        <span v-if="detailData.examination.vital_signs?.height" class="q-ml-md">
                          TB: {{ detailData.examination.vital_signs.height }} cm
                        </span>
                      </div>
                    </div>
                    <div class="examination-row">
                      <div class="examination-label">Subjektif</div>
                      <div class="examination-value">{{ detailData.examination.subjective || '—' }}</div>
                    </div>
                    <div class="examination-row">
                      <div class="examination-label">Objektif</div>
                      <div class="examination-value">{{ detailData.examination.objective || '—' }}</div>
                    </div>
                    <div class="examination-row">
                      <div class="examination-label">Asesmen</div>
                      <div class="examination-value">{{ detailData.examination.assessment || '—' }}</div>
                    </div>
                    <div class="examination-row">
                      <div class="examination-label">Rencana</div>
                      <div class="examination-value">{{ detailData.examination.plan || '—' }}</div>
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </div>

          <div class="row q-col-gutter-md q-mt-md">
            <div class="col-12 col-md-6">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Diagnosis</div>
                  <div v-if="!detailData.diagnoses?.length" class="text-unik-text-muted">
                    Belum ada diagnosis.
                  </div>
                  <q-list v-else dense bordered separator>
                    <q-item v-for="diag in detailData.diagnoses" :key="diag.id">
                      <q-item-section>
                        <q-item-label class="text-weight-bold">
                          {{ diag.diagnosa?.kode || '' }} - {{ diag.diagnosa?.nama_id || '' }}
                        </q-item-label>
                        <q-item-label caption>Jenis: {{ diagnosisTypeLabel(diag.jenis) }}</q-item-label>
                        <q-item-label caption v-if="diag.catatan">{{ diag.catatan }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-card-section>
              </q-card>
            </div>
            <div class="col-12 col-md-6">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Prosedur / Tindakan</div>
                  <div v-if="!detailData.procedures?.length" class="text-unik-text-muted">
                    Belum ada prosedur.
                  </div>
                  <q-list v-else dense bordered separator>
                    <q-item v-for="proc in detailData.procedures" :key="proc.id">
                      <q-item-section>
                        <q-item-label class="text-weight-bold">
                          {{ proc.tindakan?.kode || '' }} - {{ proc.tindakan?.nama_id || '' }}
                        </q-item-label>
                        <q-item-label caption>
                          Jumlah: {{ proc.jumlah }} · Harga: {{ formatCurrency(proc.harga) }}
                        </q-item-label>
                        <q-item-label caption v-if="proc.tarif_id">
                          Tarif: {{ proc.tarif?.nama_tarif || '' }}
                        </q-item-label>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-card-section>
              </q-card>
            </div>
          </div>

          <div class="row q-col-gutter-md q-mt-md">
            <div class="col-12">
              <q-card flat bordered class="unik-card detail-section">
                <q-card-section>
                  <div class="detail-title">Resep Obat</div>
                  <div v-if="!detailData.prescriptions?.length" class="text-unik-text-muted">
                    Belum ada resep obat.
                  </div>
                  <q-list v-else dense bordered separator>
                    <q-item v-for="rx in detailData.prescriptions" :key="rx.id">
                      <q-item-section>
                        <q-item-label class="text-weight-bold">
                          {{ rx.obat?.kode_kfa || '' }} - {{ rx.obat?.nama_obat || '' }}
                        </q-item-label>
                        <q-item-label caption>
                          Jumlah: {{ rx.jumlah }} {{ rx.obat?.satuan || '' }} · Aturan pakai: {{ rx.aturan_pakai }}
                        </q-item-label>
                        <q-item-label caption v-if="rx.catatan">Catatan: {{ rx.catatan }}</q-item-label>
                        <q-item-label caption>Harga: {{ formatCurrency(rx.harga) }}</q-item-label>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Tutup" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="examOpen">
      <q-card class="unik-form-dialog unik-form-dialog--wide">
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-h6 text-weight-bold text-unik-text">
              {{ selectedVisit ? 'Pemeriksaan: ' + selectedVisit.visit_number : 'Pemeriksaan Baru' }}
            </div>
            <div v-if="selectedVisit" class="text-caption text-unik-text-muted">
              {{ selectedVisit.patient_name }} · {{ formatDate(selectedVisit.visit_date) }}
            </div>
          </div>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>

        <q-separator />

        <div v-if="examLoading" class="row justify-center q-pa-xl">
          <q-spinner color="primary" size="36px" />
        </div>

        <q-form v-else @submit.prevent="saveExamination">
          <q-card-section class="unik-form-body">
            <q-banner v-if="examFormError" class="unik-alert-error" rounded dense>
              {{ examFormError }}
            </q-banner>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-4">
                <q-input
                  v-model.trim="examForm.vital_signs.systolic"
                  outlined
                  dense
                  label="Sistole (mmHg) *"
                  type="number"
                  min="50"
                  max="300"
                  :rules="[val => Boolean(val) || 'Wajib diisi']"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  v-model.trim="examForm.vital_signs.diastolic"
                  outlined
                  dense
                  label="Diastole (mmHg) *"
                  type="number"
                  min="30"
                  max="200"
                  :rules="[val => Boolean(val) || 'Wajib diisi']"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  v-model.trim="examForm.vital_signs.heart_rate"
                  outlined
                  dense
                  label="Nadi (x/menit) *"
                  type="number"
                  min="30"
                  max="250"
                  :rules="[val => Boolean(val) || 'Wajib diisi']"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md q-mt-md">
              <div class="col-12 col-md-3">
                <q-input
                  v-model.trim="examForm.vital_signs.temperature"
                  outlined
                  dense
                  label="Suhu (°C)"
                  type="number"
                  step="0.1"
                  min="30"
                  max="45"
                />
              </div>
              <div class="col-12 col-md-3">
                <q-input
                  v-model.trim="examForm.vital_signs.respiratory_rate"
                  outlined
                  dense
                  label="RR (x/menit)"
                  type="number"
                  min="5"
                  max="60"
                />
              </div>
              <div class="col-12 col-md-3">
                <q-input
                  v-model.trim="examForm.vital_signs.spo2"
                  outlined
                  dense
                  label="SpO2 (%)"
                  type="number"
                  min="50"
                  max="100"
                />
              </div>
              <div class="col-12 col-md-3">
                <q-input
                  v-model.trim="examForm.vital_signs.weight"
                  outlined
                  dense
                  label="Berat Badan (kg)"
                  type="number"
                  step="0.1"
                  min="0"
                  max="300"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md q-mt-md">
              <div class="col-12 col-md-6">
                <q-input
                  v-model.trim="examForm.vital_signs.height"
                  outlined
                  dense
                  label="Tinggi Badan (cm)"
                  type="number"
                  step="0.1"
                  min="0"
                  max="250"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md q-mt-md">
              <div class="col-12">
                <q-input
                  v-model.trim="examForm.subjective"
                  outlined
                  dense
                  label="Subjektif (Keluhan Pasien) *"
                  type="textarea"
                  rows="3"
                  :rules="[val => Boolean(val?.trim()) || 'Wajib diisi']"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md q-mt-md">
              <div class="col-12">
                <q-input
                  v-model.trim="examForm.objective"
                  outlined
                  dense
                  label="Objektif (Temuan Fisik) *"
                  type="textarea"
                  rows="3"
                  :rules="[val => Boolean(val?.trim()) || 'Wajib diisi']"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md q-mt-md">
              <div class="col-12">
                <q-input
                  v-model.trim="examForm.assessment"
                  outlined
                  dense
                  label="Asesmen (Diagnosis Kerja) *"
                  type="textarea"
                  rows="3"
                  :rules="[val => Boolean(val?.trim()) || 'Wajib diisi']"
                />
              </div>
            </div>

            <div class="row q-col-gutter-md q-mt-md">
              <div class="col-12">
                <q-input
                  v-model.trim="examForm.plan"
                  outlined
                  dense
                  label="Rencana (Terapi/Edukasi) *"
                  type="textarea"
                  rows="3"
                  :rules="[val => Boolean(val?.trim()) || 'Wajib diisi']"
                />
              </div>
            </div>

            <hr class="q-my-md" />

            <div class="text-h6 text-weight-bold q-mb-md">Diagnosis</div>
            <DiagnosisList
              :diagnoses="examForm.diagnoses"
              :diagnosa-options="diagnosaOptions"
              @update="updateDiagnoses"
            />

            <hr class="q-my-md" />

            <div class="text-h6 text-weight-bold q-mb-md">Prosedur / Tindakan</div>
            <ProcedureList
              :procedures="examForm.procedures"
              :tindakan-options="tindakanOptions"
              :tarif-options="tarifOptions"
              @update="updateProcedures"
            />

            <hr class="q-my-md" />

            <div class="text-h6 text-weight-bold q-mb-md">Resep Obat</div>
            <PrescriptionList
              :prescriptions="examForm.prescriptions"
              :obat-options="obatOptions"
              @update="updatePrescriptions"
            />

            <hr class="q-my-md" />

            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-toggle
                  v-model="examForm.finish_encounter"
                  color="positive"
                  label="Selesai kunjungan (set status Finished)"
                />
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-actions align="right" class="q-pa-md">
            <q-btn flat no-caps label="Batal" v-close-popup />
            <q-btn
              type="submit"
              color="primary"
              unelevated
              no-caps
              :label="examForm.finish_encounter ? 'Simpan & Selesai Kunjungan' : 'Simpan Pemeriksaan'"
              :loading="store.isSaving"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <q-dialog v-model="statusDialog.open">
      <q-card class="unik-confirm-dialog">
        <q-card-section class="text-h6 text-weight-bold">
          Ubah Status Pelayanan
        </q-card-section>
        <q-card-section class="text-body2 text-unik-text-soft">
          Yakin ingin mengubah status kunjungan <strong>{{ selectedVisit?.visit_number }}</strong> menjadi
          <strong>{{ statusLabel(statusDialog.newStatus) }}</strong>?
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Batal" v-close-popup />
          <q-btn
            color="primary"
            unelevated
            no-caps
            label="Ubah"
            :loading="statusLoading"
            @click="confirmStatusChange"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</q-page>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, reactive, ref } from 'vue'
import { notifySuccess, notifyErrorFrom, errorMessage } from '@/utils/notify'
import { usePelayananStore } from '@/stores/pelayanan/pelayanan'
import { api } from '@/boot/axios'

const DateInput = defineAsyncComponent(() => import('@/components/DateInput.vue'))
const DiagnosisList = defineAsyncComponent(() => import('./comp/DiagnosisList.vue'))
const ProcedureList = defineAsyncComponent(() => import('./comp/ProcedureList.vue'))
const PrescriptionList = defineAsyncComponent(() => import('./comp/PrescriptionList.vue'))

const store = usePelayananStore()

const filters = reactive({
  search: '',
  visit_date_from: '',
  visit_date_to: '',
  poli_id: null,
  encounter_status: null,
})

const detailOpen = ref(false)
const detailLoading = ref(false)
const detailError = ref('')
const detailData = ref(null)

const examOpen = ref(false)
const examLoading = ref(false)
const examFormError = ref('')
const selectedVisit = ref(null)

const examForm = reactive({
  vital_signs: {
    systolic: '',
    diastolic: '',
    heart_rate: '',
    temperature: '',
    respiratory_rate: '',
    spo2: '',
    weight: '',
    height: '',
  },
  subjective: '',
  objective: '',
  assessment: '',
  plan: '',
  diagnoses: [],
  procedures: [],
  prescriptions: [],
  finish_encounter: false,
})

const statusDialog = reactive({
  open: false,
  newStatus: 'finished',
})
const statusLoading = ref(false)

const poliOptions = ref([])
const diagnosaOptions = ref([])
const tindakanOptions = ref([])
const tarifOptions = ref([])
const obatOptions = ref([])

const statusFilterOptions = [
  { label: 'Semua Status', value: null },
  { label: 'Dijadwalkan', value: 'planned' },
  { label: 'Datang', value: 'arrived' },
  { label: 'Sedang Berlangsung', value: 'in-progress' },
  { label: 'Selesai', value: 'finished' },
]

const columns = [
  { name: 'visit_number', label: 'No. Kunjungan & Waktu', field: 'visit_number', align: 'left' },
  { name: 'patient', label: 'Pasien', field: 'patient_name', align: 'left' },
  { name: 'poli', label: 'Poli & Dokter', field: 'poli', align: 'left' },
  { name: 'payer', label: 'Penjamin', field: 'payer', align: 'left' },
  { name: 'encounter_status', label: 'Status Pelayanan', field: 'encounter_status', align: 'center' },
  { name: 'actions', label: 'Aksi', field: 'actions', align: 'right' },
]

const summaryCards = computed(() => [
  {
    label: 'Total Kunjungan',
    value: store.summary.total,
    icon: 'medical_services',
    toneClass: 'bg-unik-action-soft text-primary',
  },
  {
    label: 'Selesai',
    value: store.summary.finished,
    icon: 'check_circle',
    toneClass: 'bg-unik-positive-soft text-positive',
  },
  {
    label: 'Sedang Berlangsung',
    value: store.summary['in-progress'],
    icon: 'local_hospital',
    toneClass: 'bg-unik-info-soft text-unik-info-strong',
  },
])

function statusLabel(value) {
  const map = {
    planned: 'Dijadwalkan',
    arrived: 'Datang',
    'in-progress': 'Sedang Berlangsung',
    finished: 'Selesai',
  }
  return map[value] ?? value ?? '—'
}

function statusColor(value) {
  const map = {
    planned: 'info',
    arrived: 'warning',
    'in-progress': 'primary',
    finished: 'positive',
  }
  return map[value] ?? 'grey'
}

function visitTypeLabel(value) {
  const map = { new: 'Kunjungan Baru', follow_up: 'Kunjungan Ulang', other: 'Lainnya' }
  return map[value] ?? value ?? '—'
}

function visitMethodLabel(value) {
  const map = { walk_in: 'Datang Langsung', referral: 'Rujukan', emergency: 'Gawat Darurat', other: 'Lainnya' }
  return map[value] ?? value ?? '—'
}

function diagnosisTypeLabel(value) {
  const map = { primer: 'Primer', sekunder: 'Sekunder', komplikasi: 'Komplikasi', lain: 'Lainnya' }
  return map[value] ?? value ?? '—'
}

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function formatCurrency(value) {
  if (!value) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value)
}

function loadPage(page = store.pagination.page) {
  store.fetchVisits({
    page,
    search: filters.search,
    visit_date_from: filters.visit_date_from,
    visit_date_to: filters.visit_date_to,
    poli_id: filters.poli_id,
    encounter_status: filters.encounter_status,
    reset: page === 1,
  })
}

async function fetchOptions() {
  try {
    const [poliRes, diagnosaRes, tindakanRes, tarifRes, obatRes] = await Promise.all([
      api.get('/master/poli', { params: { is_active: true, per_page: 100 } }),
      api.get('/master/diagnosa', { params: { is_active: true, per_page: 200 } }),
      api.get('/master/tindakan', { params: { is_active: true, per_page: 200 } }),
      api.get('/master/tarif', { params: { is_active: true, per_page: 200 } }),
      api.get('/master/obat', { params: { is_active: true, per_page: 200 } }),
    ])
    poliOptions.value = poliRes.data.data ?? []
    diagnosaOptions.value = diagnosaRes.data.data ?? []
    tindakanOptions.value = tindakanRes.data.data ?? []
    tarifOptions.value = tarifRes.data.data ?? []
    obatOptions.value = obatRes.data.data ?? []
  } catch (error) {
    console.error('Gagal memuat opsi master:', error)
  }
}

async function openDetail(row) {
  detailOpen.value = true
  detailLoading.value = true
  detailError.value = ''
  detailData.value = null
  try {
    detailData.value = await store.fetchDetail(row.id)
  } catch (error) {
    detailError.value = errorMessage(error, 'Detail kunjungan gagal dimuat.')
  } finally {
    detailLoading.value = false
  }
}

async function openExamination(visit) {
  selectedVisit.value = visit
  examFormError.value = ''
  examForm.vital_signs = {
    systolic: '',
    diastolic: '',
    heart_rate: '',
    temperature: '',
    respiratory_rate: '',
    spo2: '',
    weight: '',
    height: '',
  }
  examForm.subjective = ''
  examForm.objective = ''
  examForm.assessment = ''
  examForm.plan = ''
  examForm.diagnoses = []
  examForm.procedures = []
  examForm.prescriptions = []
  examForm.finish_encounter = false

  if (visit.examination) {
    examForm.vital_signs = visit.examination.vital_signs || examForm.vital_signs
    examForm.subjective = visit.examination.subjective || ''
    examForm.objective = visit.examination.objective || ''
    examForm.assessment = visit.examination.assessment || ''
    examForm.plan = visit.examination.plan || ''
  }
  if (visit.diagnoses?.length) {
    examForm.diagnoses = visit.diagnoses.map(d => ({
      diagnosa_id: d.diagnosa_id,
      jenis: d.jenis,
      catatan: d.catatan || '',
    }))
  }
  if (visit.procedures?.length) {
    examForm.procedures = visit.procedures.map(p => ({
      tindakan_id: p.tindakan_id,
      tarif_id: p.tarif_id,
      jumlah: p.jumlah,
    }))
  }
  if (visit.prescriptions?.length) {
    examForm.prescriptions = visit.prescriptions.map(r => ({
      obat_id: r.obat_id,
      jumlah: r.jumlah,
      aturan_pakai: r.aturan_pakai,
      catatan: r.catatan || '',
    }))
  }

  await fetchOptions()
  examOpen.value = true
}

function updateDiagnoses(diagnoses) {
  examForm.diagnoses = diagnoses
}

function updateProcedures(procedures) {
  examForm.procedures = procedures
}

function updatePrescriptions(prescriptions) {
  examForm.prescriptions = prescriptions
}

async function saveExamination() {
  if (!selectedVisit.value) return
  examFormError.value = ''
  try {
    await store.saveExamination(selectedVisit.value.id, examForm)
    notifySuccess(examForm.finish_encounter ? 'Pemeriksaan disimpan & kunjungan diselesaikan.' : 'Pemeriksaan berhasil disimpan.')
    examOpen.value = false
    loadPage()
  } catch (error) {
    examFormError.value = errorMessage(error, 'Pemeriksaan gagal disimpan.')
  }
}

async function confirmStatusChange() {
  if (!selectedVisit.value || !statusDialog.newStatus) return
  statusLoading.value = true
  try {
    await store.updateStatus(selectedVisit.value.id, statusDialog.newStatus)
    notifySuccess(`Status kunjungan berhasil diubah menjadi ${statusLabel(statusDialog.newStatus)}.`)
    statusDialog.open = false
    loadPage()
  } catch (error) {
    notifyErrorFrom(error, 'Status kunjungan gagal diubah.')
  } finally {
    statusLoading.value = false
  }
}

onMounted(() => {
  loadPage(1)
})
</script>

<style scoped lang="scss">
.pelayanan-page {
  background: var(--unik-bg);
}

.pelayanan-breadcrumbs {
  margin-bottom: 18px;
  color: var(--unik-text-muted);
  font-size: 0.85rem;
  font-weight: 600;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.unik-page-title {
  margin: 0;
  color: var(--unik-text);
  font-size: 1.7rem;
  font-weight: 800;
  line-height: 1.2;
}

.unik-page-subtitle {
  margin: 4px 0 0;
  color: var(--unik-text-muted);
  font-size: 0.92rem;
}

.unik-card {
  border-radius: 14px;
  border-color: var(--unik-border);
  background: var(--unik-surface);
}

.summary-label {
  color: var(--unik-text-muted);
  font-size: 0.82rem;
  font-weight: 600;
}

.summary-value {
  margin-top: 4px;
  color: var(--unik-text);
  font-size: 1.55rem;
  font-weight: 800;
  line-height: 1.15;
}

.summary-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
}

.bg-unik-action-soft { background: var(--unik-action-soft); }
.bg-unik-positive-soft { background: var(--unik-positive-soft); }
.bg-unik-info-soft { background: var(--unik-info-soft); }
.text-primary { color: var(--unik-action); }
.text-positive { color: var(--unik-positive-strong); }
.text-unik-info-strong { color: var(--unik-info-strong); }

.detail-body {
  max-height: 75vh;
  overflow-y: auto;
}

.detail-section {
  height: 100%;
}

.detail-title {
  margin-bottom: 12px;
  color: var(--unik-text);
  font-size: 0.92rem;
  font-weight: 800;
}

.detail-grid {
  display: grid;
  grid-template-columns: 132px 1fr;
  gap: 8px 12px;
  margin: 0;
  font-size: 0.85rem;
}

.detail-grid dt {
  color: var(--unik-text-muted);
}

.detail-grid dd {
  margin: 0;
  color: var(--unik-text);
  font-weight: 600;
  word-break: break-word;
}

.examination-detail {
  display: grid;
  gap: 10px;
}

.examination-row {
  display: grid;
  grid-template-columns: 130px 1fr;
  gap: 12px;
  align-items: start;
}

.examination-label {
  color: var(--unik-text-muted);
  font-size: 0.85rem;
  font-weight: 600;
}

.examination-value {
  color: var(--unik-text);
  font-size: 0.88rem;
  word-break: break-word;
}

@media (max-width: 767px) {
  .examination-row {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>