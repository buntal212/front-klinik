# Aturan Frontend U-NIK (`front-klinik`)

Dokumen ini melengkapi `../AGENTS.md` dan `../rule.md` khusus untuk pekerjaan di `front-klinik/`.

## Skill & Standar UI Wajib

- Setiap kali membuat **menu**, **halaman (`page`)**, **form**, **dialog**, atau melakukan perbaikan UI baru, AI/developer **wajib** membaca dan menerapkan kedua skill lokal berikut:
  - `.agents/skills/impeccable/SKILL.md`
  - `.agents/skills/apple-design/SKILL.md`
- Gunakan tema global (`docs/tema-global.md`), token `--unik-*` di `src/css/app.scss`, dan variabel brand di `src/css/quasar.variables.scss`. Jangan menulis warna hex atau palet bawaan Quasar (`grey-*`, `blue-*`, `red-*`, dll.) di berkas `.vue`.
- Gunakan komponen dan utilitas global yang sudah tersedia (`docs/komponen-global.md`), seperti `DateInput.vue`, `RegionSearchSelect.vue`, `src/utils/notify.js`, dan `src/utils/age.js`.
- Pastikan seluruh tampilan responsif untuk desktop dan mobile/HP (`<= 700px`) tanpa horizontal overflow.
