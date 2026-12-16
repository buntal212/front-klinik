# Tema Global Frontend UNik

Dokumen ini menjelaskan cara memakai tema global di `front-klinik`. Semua halaman harus memakai warna, jarak, dan kelas yang sama agar tampilan aplikasi seragam. Jangan membuat warna atau jarak sendiri di tiap halaman.

## Sumber tema

| Berkas                          | Isi                                                                                                                                  | Kapan diubah                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| `src/css/quasar.variables.scss` | Warna merek dan status Quasar: `$primary`, `$secondary`, `$accent`, `$positive`, `$negative`, `$info`, `$warning`                    | Saat warna merek atau warna status berubah    |
| `src/css/app.scss`              | Token CSS `--unik-*` (latar, permukaan, teks, garis, warna lembut), kelas warna tema, kelas tata letak, dan aturan jarak form/dialog | Saat warna netral, radius, atau jarak berubah |

Warna utama dan warna status ditulis sekali di `quasar.variables.scss`, lalu diteruskan ke token CSS:

| Variabel Quasar | Token CSS                | Nilai     |
| --------------- | ------------------------ | --------- |
| `$primary`      | `--unik-action`          | `#195eaa` |
| `$positive`     | `--unik-positive-strong` | `#0f766e` |
| `$negative`     | `--unik-negative-strong` | `#c10015` |
| `$info`         | `--unik-info-strong`     | `#0891b2` |
| `$warning`      | `--unik-warning-strong`  | `#b45309` |

Jadi `color="primary"` pada komponen Quasar dan `var(--unik-action)` di CSS selalu menghasilkan warna yang sama.

> Bila `$primary` atau `$negative` diubah, perbarui juga `--unik-action-rgb` atau `--unik-negative-rgb` di `app.scss`. Nilai RGB ini dipakai untuk `rgba()`.

## Aturan utama

1. Jangan menulis warna hex, `rgb()`, atau nama warna langsung di berkas `.vue`.
2. Jangan memakai palet bawaan Quasar, misalnya `text-grey-7`, `bg-red-1`, `color="blue-1"`, `teal-9`, atau `amber-1`. Palet ini tidak mengikuti tema.
3. Untuk warna merek dan status pada komponen Quasar, pakai nama brand: `primary`, `positive`, `negative`, `warning`, `info`.
4. Untuk warna netral dan warna lembut, pakai kelas atau nama warna `unik-*` dari tabel di bawah.
5. Di CSS komponen, pakai `var(--unik-*)`.
6. Jangan menulis `padding` pada pembungkus halaman atau kartu dialog form. Pakai kelas global.

## Kelas warna tema

Setiap token warna berikut punya dua kelas: `text-unik-<nama>` untuk warna teks dan `bg-unik-<nama>` untuk latar.

| Nama                                         | Pemakaian                                                 |
| -------------------------------------------- | --------------------------------------------------------- |
| `text`, `text-strong`                        | Judul dan teks utama                                      |
| `text-soft`                                  | Teks isi sekunder, pesan konfirmasi                       |
| `text-muted`                                 | Keterangan, label kecil, caption, status nonaktif         |
| `text-faint`                                 | Placeholder, ikon kosong, nilai `-`                       |
| `surface`, `surface-alt`                     | Latar kartu dan latar tab/area kedua                      |
| `border`                                     | Warna garis                                               |
| `action`, `action-strong`, `action-soft`     | Aksen biru; `action-soft` untuk latar avatar, badge, chip |
| `positive-strong`, `positive-soft`           | Status aktif atau berhasil                                |
| `info-strong`, `info-soft`                   | Status informasi                                          |
| `warning-strong`, `warning-soft`             | Peringatan                                                |
| `negative-strong`, `negative-soft`           | Galat                                                     |
| `neutral-soft`                               | Latar badge netral                                        |
| `accent-purple-strong`, `accent-purple-soft` | Kategori tambahan, mis. jenis Asuransi                    |

Karena Quasar mengubah prop `color` menjadi kelas `bg-<nama>` dan `text-color` menjadi `text-<nama>`, nama ini juga bisa dipakai langsung di prop komponen:

```vue
<!-- Benar -->
<q-avatar color="unik-action-soft" text-color="primary" icon="person" />
<q-badge :color="item.is_active ? 'positive' : 'unik-text-muted'">Aktif</q-badge>
<q-chip color="unik-positive-soft" text-color="unik-positive-strong">Jaminan</q-chip>
<div class="text-caption text-unik-text-muted">Kode dibuat otomatis.</div>
<q-icon name="inbox" color="unik-text-faint" />

<!-- Salah -->
<q-avatar color="blue-1" text-color="primary" />
<div class="text-caption text-grey-7">Kode dibuat otomatis.</div>
```

Tabel padanan untuk mengganti palet Quasar lama:

| Lama                                                 | Baru                                              |
| ---------------------------------------------------- | ------------------------------------------------- |
| `text-grey-5`, `color="grey-5"`                      | `text-unik-text-faint`, `color="unik-text-faint"` |
| `text-grey-6`, `text-grey-7`, `'grey-6'`, `'grey-7'` | `text-unik-text-muted`, `'unik-text-muted'`       |
| `text-grey-8`, `grey-9`                              | `text-unik-text-soft`, `unik-text-soft`           |
| `grey-2`                                             | `unik-neutral-soft`                               |
| `bg-grey-1`                                          | `bg-unik-surface-alt`                             |
| `blue-1`                                             | `unik-action-soft`                                |
| `teal-1` / `teal-9`, `green-1`                       | `unik-positive-soft` / `unik-positive-strong`     |
| `amber-1` / `amber-10`                               | `unik-warning-soft` / `unik-warning-strong`       |
| `bg-red-1 text-negative` pada `q-banner`             | `unik-alert-error`                                |

## Banner galat

Semua pesan galat di form atau daftar memakai `unik-alert-error`:

```vue
<q-banner v-if="formError" class="unik-alert-error" rounded dense>
  {{ formError }}
</q-banner>
```

Isi pesan diambil dengan `errorMessage` dari `src/utils/notify.js` (lihat `docs/komponen-global.md`).

## Halaman

| Kelas                                     | Kegunaan                                                                     |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| `.unik-page`                              | Latar halaman (`--unik-bg`)                                                  |
| `.unik-page-container`                    | Jarak halaman seragam: 24/28/48 px di desktop, 16/14/36 px di layar ≤ 700 px |
| `.unik-card`                              | Kartu dengan garis, radius, dan latar seragam                                |
| `.unik-page-title`, `.unik-page-subtitle` | Judul dan keterangan halaman                                                 |
| `.unik-breadcrumbs`                       | Remah roti                                                                   |

```vue
<q-page class="unik-page">
  <div class="unik-page-container">
    <q-breadcrumbs class="unik-breadcrumbs">...</q-breadcrumbs>
    <h1 class="unik-page-title">Master Poli</h1>
    <p class="unik-page-subtitle">Kelola data poli klinik.</p>
    <q-card flat bordered class="unik-card">...</q-card>
  </div>
</q-page>
```

## Form dalam dialog

Pola standar form dialog:

```vue
<q-dialog v-model="open" persistent>
  <q-card class="unik-form-dialog">
    <q-card-section class="row items-center justify-between">
      <div class="text-h6 text-weight-bold text-unik-text">Tambah Poli</div>
      <q-btn flat round dense icon="close" v-close-popup />
    </q-card-section>

    <q-separator />

    <q-form @submit.prevent="save">
      <q-card-section class="unik-form-body">
        <q-banner v-if="formError" class="unik-alert-error" rounded dense>{{ formError }}</q-banner>
        <q-input v-model="form.nama" outlined dense label="Nama *" />

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6"><q-input outlined dense label="Kode BPJS" /></div>
          <div class="col-12 col-sm-6"><q-input outlined dense label="Kode SATUSEHAT" /></div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="right">
        <q-btn flat no-caps label="Batal" v-close-popup />
        <q-btn type="submit" color="primary" unelevated no-caps label="Simpan" />
      </q-card-actions>
    </q-form>
  </q-card>
</q-dialog>
```

| Kelas                     | Kegunaan                                                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `.unik-form-dialog`       | Kartu dialog form, lebar maksimum 560 px                                                                                       |
| `.unik-form-dialog--wide` | Tambahan untuk form besar atau bertab (mis. Pegawai), lebar maksimum 920 px                                                    |
| `.unik-confirm-dialog`    | Kartu dialog konfirmasi, lebar maksimum 420 px                                                                                 |
| `.unik-form-body`         | Wadah field: susunan kolom dengan jarak `--unik-form-gap` (16 px). Pakai pada `q-card-section` atau `q-tab-panel` berisi field |
| `.unik-form-banner`       | Section banner galat di atas tab form; jarak bawahnya dihapus agar tidak dobel dengan panel                                    |

Jarak dalam kartu dialog diatur global dari `--unik-dialog-pad-y` dan `--unik-dialog-pad-x` (18/24 px di desktop, 14/16 px di layar ≤ 700 px). Aturan ini berlaku untuk judul, isi form, tab panel, dan tombol aksi, sehingga semua elemen sejajar di kiri dan kanan.

Untuk jarak antarfield yang lebih lebar dalam satu wadah, ubah variabelnya di CSS komponen, jangan menambah margin:

```scss
.detail-pegawai-body {
  --unik-form-gap: 24px;
}
```

### Jangan pakai `q-gutter-*` di wadah form

`q-gutter-md` dan `q-gutter-lg` memberi margin negatif pada wadah. Bila dipasang di `q-card-section` atau `q-tab-panel`, padding kiri wadah tertutup. Baris `row q-col-gutter-md` di dalamnya juga ikut tergeser 16 px ke kiri, sehingga field menempel ke tepi dialog. Inilah penyebab form master sebelumnya tampak tanpa padding.

- Untuk wadah field, pakai `unik-form-body`.
- `row q-col-gutter-md` tetap boleh dipakai untuk field yang berdampingan.
- `q-gutter-xs` atau `q-gutter-sm` tetap boleh dipakai untuk deretan tombol, chip, atau badge di dalam `row`.

## Menambah warna baru

1. Tambahkan token di blok `:root` `src/css/app.scss`. Bila warnanya warna merek atau status, tambahkan atau ubah di `quasar.variables.scss`, lalu teruskan ke token.
2. Bila warna perlu dipakai sebagai kelas atau prop Quasar, tambahkan namanya ke daftar `$unik-theme-colors` di `app.scss`.
3. Pastikan kontras teks terhadap latar minimal 4.5:1.
4. Catat token baru di dokumen ini.

## Pemeriksaan cepat

Perintah PowerShell berikut mencari warna yang belum mengikuti tema. Hasilnya harus kosong:

```powershell
cd front-klinik/src
Select-String -Path (Get-ChildItem -Recurse -Include *.vue).FullName -Pattern '#[0-9a-fA-F]{3,8}\b|(bg|text)-(red|grey|blue|green|teal|amber|purple)-\d|q-card-section class="q-gutter|q-tab-panel[^>]*q-gutter'
```
