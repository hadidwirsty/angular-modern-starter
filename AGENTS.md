# angular-modern-starter

Portal Operasional Asuransi adalah SPA dengan Angular 22 standalone dan zoneless, TypeScript, RxJS, Angular Material 3, serta Tailwind CSS v4. Gunakan Node.js sesuai `.nvmrc` dan npm sesuai `package.json`.

## Bahasa

- Gunakan Bahasa Indonesia untuk percakapan, pertanyaan, pembaruan status, rencana, laporan review, dan teks antarmuka.
- Pertahankan nama skill, identifier kode, path, perintah, dan kutipan log dalam bentuk aslinya. Gunakan bahasa Inggris untuk identifier, nama file kode, dan pesan commit baru.

## Perintah pengembangan

| Kebutuhan                                    | Perintah                                              |
| -------------------------------------------- | ----------------------------------------------------- |
| Jalankan aplikasi                            | `npm start`                                           |
| Build produksi                               | `npm run build`                                       |
| Tes Jasmine/Karma sekali jalan dengan Chrome | `npx ng test --watch=false --browsers=ChromeHeadless` |
| Periksa tipe aplikasi                        | `npx tsc --noEmit -p tsconfig.app.json`               |
| Periksa tipe spec                            | `npx tsc --noEmit -p tsconfig.spec.json`              |
| Periksa format                               | `npm run format:check`                                |

`package.json` dan `angular.json` adalah rujukan perintah dan target yang tersedia. Build Angular juga memeriksa kompilasi template.

## Konvensi dan batasan

- Letakkan kode fitur di `src/app/features/`, infrastruktur lintas aplikasi di `src/app/core/`, serta komponen presentasional dan utilitas murni di `src/app/shared/`. Hindari impor langsung antarfitur dan jaga `core/` serta `shared/` bebas dari dependensi ke `features/`. Alias didefinisikan di `tsconfig.json`.
- Gunakan komponen standalone, `inject()` untuk dependency injection, dan bentuk fungsional untuk route guard dan HTTP interceptor. Letakkan spec `*.spec.ts` di samping komponen. Lihat `src/app/app.ts` dan `src/app/app.spec.ts` untuk contoh komponen standalone dan Angular `TestBed`.
- Pertahankan entry Tailwind di `src/tailwind.css` dan tema Sass Angular Material di `src/styles.scss`. Simpan konfigurasi publik di `src/environments/` dan rahasia di luar source serta bundle frontend.
- Periksa `git status --short` sebelum mengedit dan pertahankan perubahan pengguna yang sudah ada.

## Rujukan per tugas

- Baca bagian relevan dari `.agents/rules/project-context.md` bila tersedia untuk peta arsitektur, tooling, dan hasil onboarding. File ini lokal dan diabaikan Git. `README.md` memuat tujuan proyek, struktur, dan roadmap.
- Konfirmasi status implementasi dari source, spec, dan konfigurasi saat ini. Untuk pekerjaan routing, mulai dari `src/main.ts`, `src/app/app.config.ts`, dan `src/app/app.routes.ts`. Untuk perubahan fitur, mulai dari komponen dan spec terdekat.
