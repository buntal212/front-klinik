# Komponen dan Utilitas Global Frontend

Catatan ini menjelaskan helper global di `src/` yang harus dipakai ulang. Jangan menulis ulang helper yang sama di halaman atau komponen.

## Notifikasi: `src/utils/notify.js`

Semua notifikasi memakai satu modul ini. Jangan memanggil `$q.notify` langsung di halaman atau komponen.

```js
import {
  notifySuccess,
  notifyError,
  notifyErrorFrom,
  notifyInfo,
  notifyUnavailable,
  errorMessage,
} from '@/utils/notify'
```

| Fungsi                             | Kapan dipakai                                   | Tampilan                              |
| ---------------------------------- | ----------------------------------------------- | ------------------------------------- |
| `notifySuccess(pesan, opsi?)`      | Aksi berhasil: simpan, ubah, hapus, aktifkan    | Hijau, ikon centang, 3 detik          |
| `notifyError(pesan, opsi?)`        | Aksi gagal dengan pesan yang sudah diketahui    | Merah, ikon peringatan, 5 detik       |
| `notifyErrorFrom(error, fallback)` | Di blok `catch` dari panggilan API              | Merah, pesan diambil dari respons API |
| `notifyInfo(pesan, opsi?)`         | Informasi netral, mis. sudah keluar dari sistem | Biru, ikon info, 3 detik              |
| `notifyUnavailable(pesan?)`        | Menu atau modul yang belum tersedia             | Biru, ikon konstruksi, 3 detik        |

Contoh simpan data:

```js
try {
  await store.save(payload)
  notifySuccess('Data poli berhasil disimpan.')
} catch (error) {
  notifyErrorFrom(error, 'Data poli gagal disimpan.')
}
```

### Urutan pesan error

`errorMessage(error, fallback)` dan `notifyErrorFrom` mengambil pesan dengan urutan:

1. Pesan validasi pertama dari `error.response.data.errors`.
2. `error.response.data.message`.
3. Pesan "Tidak dapat terhubung ke server. Silakan coba kembali." bila tidak ada respons server.
4. `fallback` yang diberikan pemanggil.

Pesan validasi dari backend sudah berbahasa Indonesia (`api.klinik/lang/id/validation.php`). Jangan menampilkan stack trace, query, atau data sensitif ke pengguna.

### Opsi tambahan

Semua fungsi menerima objek opsi Quasar Notify, mis. `{ timeout: 5000, position: 'bottom' }`. Nilai bawaan: posisi `top`, durasi 3 detik (5 detik untuk `notifyError`).

### Pesan error di dalam halaman

Sebagian halaman menampilkan error sebagai banner atau teks di form (`formError`, `saveError`, `searchError`, `error`). Untuk kasus itu, pakai `errorMessage` agar urutan pesannya sama:

```js
import { errorMessage } from '@/utils/notify'

saveError.value = errorMessage(error, 'Pendaftaran belum berhasil disimpan.')
notifyError(saveError.value)
```

Store juga boleh memakai `errorMessage` untuk mengisi `state.error`, karena tidak menampilkan notifikasi sendiri.

### Jangan

- Jangan import `useQuasar` hanya untuk memanggil `$q.notify`.
- Jangan membuat notifikasi sendiri di store. Notifikasi dipanggil dari komponen yang menangani aksi pengguna.
- Jangan mengirim pesan error mentah dari server tanpa lewat `errorMessage`.
- Jangan mengambil pesan langsung dari `error.response.data.message` atau `error.response.data.errors`. Pakai `errorMessage`.

## Warna, radius, dan jarak halaman: `src/css/app.scss`

> Panduan lengkap tema global, kelas warna `text-unik-*`/`bg-unik-*`, dan pola form dialog ada di [`tema-global.md`](tema-global.md).

Semua warna aplikasi ada di blok `:root` `src/css/app.scss` sebagai variabel `--unik-*`. Warna merek dan status (`$primary`, `$positive`, dst.) ditulis di `src/css/quasar.variables.scss` dan diteruskan ke token. Jangan menulis warna hex atau palet bawaan Quasar (`grey-7`, `blue-1`, `red-1`) langsung di file `.vue`.

| Variabel                                                                                          | Dipakai untuk                                        |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `--unik-bg`                                                                                       | Latar halaman                                        |
| `--unik-surface`, `--unik-surface-alt`, `--unik-surface-hover`                                    | Latar kartu, tabel, dan baris saat kursor di atasnya |
| `--unik-text`, `--unik-text-strong`, `--unik-text-soft`, `--unik-text-muted`, `--unik-text-faint` | Teks dari paling gelap ke paling terang              |
| `--unik-border`, `--unik-border-soft`, `--unik-border-strong`, `--unik-divider`                   | Garis, pemisah baris, dan bayangan tepi              |
| `--unik-action`, `--unik-action-strong`, `--unik-action-soft`, `--unik-action-tint`               | Tombol utama, tautan, dan latar biru muda            |
| `--unik-positive-strong`, `--unik-positive-soft`                                                  | Status aktif atau berhasil                           |
| `--unik-info-strong`, `--unik-info-soft`                                                          | Status informasi                                     |
| `--unik-warning-strong`, `--unik-warning-soft`                                                    | Peringatan dan data yang perlu diubah                |
| `--unik-negative-strong`, `--unik-negative-soft`                                                  | Galat                                                |
| `--unik-neutral-soft`                                                                             | Status netral atau nonaktif                          |
| `--unik-accent-*`                                                                                 | Aksen warna kartu menu                               |
| `--unik-radius`, `--unik-radius-lg`                                                               | Sudut kartu dan dialog                               |
| `--unik-page-pad-*`                                                                               | Jarak halaman untuk `.unik-page-container`           |

Contoh:

```scss
.poli-header h1 {
  color: var(--unik-text);
}

.summary-card {
  border-color: var(--unik-border);
  background: var(--unik-surface);
}
```

Untuk `rgba()`, pakai nilai RGB yang sudah tersedia: `rgba(var(--unik-text-rgb), 0.08)`.

### Kelas tata letak global

| Kelas                                     | Kegunaan                                                              |
| ----------------------------------------- | --------------------------------------------------------------------- |
| `.unik-page-container`                    | Jarak halaman seragam. Tambahkan ke elemen pembungkus konten halaman. |
| `.unik-page`                              | Latar halaman.                                                        |
| `.unik-card`                              | Kartu dengan garis dan sudut seragam.                                 |
| `.unik-page-title`, `.unik-page-subtitle` | Judul dan keterangan halaman.                                         |
| `.unik-breadcrumbs`                       | Remah roti halaman.                                                   |
| `.unik-form-dialog`                       | Kartu dialog form (`--wide` untuk form besar).                        |
| `.unik-form-body`                         | Wadah field form dengan jarak seragam.                                |
| `.unik-alert-error`                       | Banner galat.                                                         |
| `.unik-confirm-dialog`                    | Kartu dialog konfirmasi.                                              |

Halaman cukup memakai `.unik-page-container`; jangan menulis `padding` sendiri di kelas pembungkus halaman.

### Jarak form di dialog

Semua form dalam `q-dialog` mendapat jarak dalam yang sama dari aturan global di `app.scss`. Di layar kecil, kartu dialog selalu berjarak 14px dari tepi layar. Jangan menambah `padding` atau `max-width` sendiri di kartu form, dan jangan memakai `style="max-width: ..."` langsung di template dialog. Wadah field memakai `unik-form-body`, bukan `q-gutter-md`; lihat `tema-global.md`.

## Helper umur: `src/utils/age.js`

- `ageParts(tanggalLahir, tanggalAcuan)` mengembalikan `{ years, months, days }` atau `null`.
- `ageLabel(tanggalLahir, tanggalAcuan)` mengembalikan teks "X tahun, Y bulan, Z hari".

Perhitungan ini sama dengan `App\Support\AgeCalculator` di backend. Jangan membuat perhitungan umur lain.

## Input tanggal: `src/components/DateInput.vue`

Semua input tanggal wajib memakai `DateInput` (jangan memakai `<q-input type="date">` bawaan browser).

- `v-model` tetap menggunakan format API `YYYY-MM-DD` (atau `''`), sedangkan tampilan dan ketikan memakai format `dd/mm/yyyy`.
- Di layar HP (`<= 700 px`), kalender `QDate` otomatis terbuka dalam dialog terpusat melalui `QPopupProxy` sehingga tidak melebihi batas layar.
- Mendukung prop standar `label`, `dense`, `outlined`, `clearable`, `disable`, `readonly`, `hint`, `error`, `error-message`, dan `rules`.

## Pencarian wilayah: `src/components/RegionSearchSelect.vue`

Dipakai untuk memilih Provinsi, Kabupaten/Kota, Kecamatan, dan Desa/Kelurahan tanpa memuat seluruh daftar di awal.

- Pencarian baru memanggil API `/api/v1/master/wilayah/{level}` setelah pengguna mengetik minimal **2 karakter**.
- `v-model` mengikat `kode` wilayah; event `@select-item` mengirim objek wilayah lengkap (termasuk relasi parent) agar hierarki di atasnya dapat diisi otomatis bila belum dipilih.

## Menambah helper global baru

1. Taruh file di `src/utils/`.
2. Tulis komentar singkat di bagian atas file tentang tujuan helper.
3. Pakai helper itu di semua halaman terkait, lalu hapus kode lama yang digantikan.
4. Tambahkan bagian singkat di dokumen ini.
