// Satu mekanisme notifikasi global di frontend.
// Dipakai di semua halaman: berhasil, gagal, info, dan modul belum tersedia.
// Contoh lama di ModuleLayout.vue dan applicationlauncher/IndexPage.vue sudah memakai helper ini.

import { Notify } from 'quasar'

const DEFAULT_OPTIONS = {
  position: 'top',
  timeout: 3000,
}

function show({ type, icon, message, timeout, ...options }) {
  return Notify.create({
    ...DEFAULT_OPTIONS,
    type,
    icon,
    message,
    timeout: timeout ?? DEFAULT_OPTIONS.timeout,
    ...options,
  })
}

export function notifySuccess(message, options = {}) {
  return show({
    type: 'positive',
    icon: 'check_circle',
    message: message || 'Data berhasil disimpan.',
    ...options,
  })
}

export function notifyError(message, options = {}) {
  return show({
    type: 'negative',
    icon: 'error_outline',
    message: message || 'Aksi gagal diproses.',
    timeout: 5000,
    ...options,
  })
}

export function notifyInfo(message, options = {}) {
  return show({
    type: 'info',
    icon: 'info',
    message: message || 'Informasi.',
    ...options,
  })
}

export function notifyUnavailable(message = 'Modul dalam pengembangan', options = {}) {
  return show({
    type: 'info',
    icon: 'construction',
    message,
    ...options,
  })
}

/**
 * Ambil pesan yang layak tampil dari error API.
 * Urutan: pesan validasi per field, message, lalu fallback.
 */
export function errorMessage(error, fallback = 'Aksi gagal diproses.') {
  const data = error?.response?.data

  if (data?.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors).flat().find(Boolean)
    if (first) return String(first)
  }

  if (data?.message) return String(data.message)
  if (!error?.response && error?.message) {
    return 'Tidak dapat terhubung ke server. Silakan coba kembali.'
  }

  return fallback
}

export function notifyErrorFrom(error, fallback) {
  return notifyError(errorMessage(error, fallback))
}
