<a id="readme-top"></a>

<div align="center">
  <h1>Angular Modern Starter — Portal Operasional Asuransi</h1>
  <p>
    Aplikasi portal operasional asuransi berbasis <strong>Angular 22</strong> modern dengan arsitektur
    <em>Standalone Components</em>, <em>Clean Architecture</em>, <strong>Angular Material</strong>,
    <strong>Tailwind CSS v4</strong>, <strong>Angular Signals + RxJS</strong>, serta unit testing
    <strong>Jasmine &amp; Karma</strong>.
  </p>

  <p>
    <a href="https://angular.dev/"><img src="https://img.shields.io/badge/Angular-22.3-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular 22.3" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6.0" /></a>
    <a href="https://material.angular.dev/"><img src="https://img.shields.io/badge/Angular_Material-22-3F51B5?style=for-the-badge&logo=angular&logoColor=white" alt="Angular Material 22" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
    <a href="https://rxjs.dev/"><img src="https://img.shields.io/badge/RxJS-7.8-B7178C?style=for-the-badge&logo=reactivex&logoColor=white" alt="RxJS 7.8" /></a>
    <a href="https://jasmine.github.io/"><img src="https://img.shields.io/badge/Jasmine_%26_Karma-Tested-8A4182?style=for-the-badge&logo=jasmine&logoColor=white" alt="Jasmine & Karma" /></a>
    <a href="https://prettier.io/"><img src="https://img.shields.io/badge/Prettier-Formatted-F7B93E?style=for-the-badge&logo=prettier&logoColor=black" alt="Prettier" /></a>
  </p>
</div>

---

## Table of Contents

- [About The Project](#about-the-project)
- [Architecture & Folder Structure](#architecture--folder-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Development Roadmap](#development-roadmap)
- [Author](#author)

---

## About The Project

**`angular-modern-starter`** adalah proyek portfolio _frontend_ yang dirancang untuk mempraktikkan standar produksi Angular modern pada studi kasus **Portal Operasional Asuransi** (_Insurance Operations Portal_): manajemen sesi agen/underwriter berbasis JWT, dasbor ringkasan portofolio, pengelolaan & penerbitan polis, serta pelacakan klaim.

### Highlights Teknis

- **Angular 22.3 (Standalone & Zoneless by Default):** Tanpa `NgModule`, menggunakan `bootstrapApplication()`, `inject()`, dan _strict template type-checking_.
- **Clean Architecture & Path Aliases:** Pemisahan jelas antara `core/`, `shared/`, dan `features/` lengkap dengan alias `@core/*`, `@shared/*`, `@features/*`, dan `@env/*`.
- **UI Responsif (Angular Material 3 + Tailwind CSS v4):** Pipeline style dipisahkan bersih antara `src/tailwind.css` (PostCSS) dan `src/styles.scss` (Sass Material 3 tema _Azure/Blue_) tanpa _deprecation warning_.
- **Code Quality & Formatting:** Terkonfigurasi dengan Prettier, `prettier-plugin-tailwindcss` (auto-sort class Tailwind pada template HTML Angular), serta `.editorconfig`.
- **Unit Testing:** Menggunakan **Jasmine & Karma** (`@angular/build:unit-test`) dengan dukungan `ChromeHeadless` untuk CI/CD.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Architecture & Folder Structure

```text
src/
├── app/
│   ├── core/                     # Singleton & infrastruktur lintas-aplikasi
│   │   ├── auth/                 # AuthService & manajemen sesi token JWT
│   │   ├── guards/               # Functional Route Guards (CanActivateFn)
│   │   ├── interceptors/         # Functional HTTP Interceptors (HttpInterceptorFn)
│   │   ├── layout/               # App shell responsif (navigasi & toolbar)
│   │   └── models/               # Tipe data domain global & kontrak API
│   ├── shared/                   # Komponen UI presentational & utilitas murni
│   │   ├── components/           # Komponen reusable (badge, kartu metrik, dll.)
│   │   └── pipes/                # Custom pipes (format mata uang & label status)
│   ├── features/                 # Modul fitur domain bisnis (Lazy-Loaded)
│   │   ├── auth/                 # Halaman masuk (Login JWT + Reactive Forms)
│   │   ├── dashboard/            # Dasbor portofolio asuransi (Signals + computed)
│   │   ├── policies/             # Daftar polis, filter reaktif, formulir polis
│   │   └── claims/               # Pengajuan & pelacakan status klaim
│   ├── app.config.ts             # Konfigurasi global providers
│   ├── app.routes.ts             # Konfigurasi root routing & lazy loading
│   └── app.{ts,html,scss,spec.ts}
├── environments/                 # Konfigurasi environment (dev & prod fileReplacements)
├── styles.scss                   # Tema Angular Material 3 (SCSS)
└── tailwind.css                  # Entry point Tailwind CSS v4 (plain CSS)
```

### Dependency Rules

- `features/*` boleh mengimpor dari `@core/*`, `@shared/*`, dan `@env/*`, dan tidak saling mengimpor langsung antar-fitur.
- `core/*` dan `shared/*` tidak boleh bergantung pada `features/*`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Getting Started

### Prerequisites

- **Node.js `24.22.3`** (terkunci di `.nvmrc`; disarankan menggunakan `nvm`)
- **npm `11.x`**
- **Google Chrome** (untuk menjalankan unit test Karma/ChromeHeadless)

### Installation

1. Clone repositori ini:
   ```bash
   git clone https://github.com/hadidwirsty/angular-modern-starter.git
   cd angular-modern-starter
   ```
2. Aktifkan versi Node sesuai `.nvmrc`:
   ```bash
   nvm use
   ```
3. Pasang seluruh dependensi:
   ```bash
   npm install
   ```
4. Jalankan development server:
   ```bash
   npm start
   ```
5. Buka browser di `http://localhost:4200/`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Available Scripts

| Perintah                                              | Kegunaan                                                 |
| :---------------------------------------------------- | :------------------------------------------------------- |
| `npm start`                                           | Menjalankan dev server lokal di `http://localhost:4200/` |
| `npm run build`                                       | Membuat _production build_ di `dist/`                    |
| `npm run watch`                                       | Build mode development dengan _file watcher_             |
| `npm test`                                            | Menjalankan unit test Jasmine & Karma (mode watch)       |
| `npx ng test --watch=false --browsers=ChromeHeadless` | Menjalankan unit test sekali jalan secara _headless_     |
| `npm run format`                                      | Memformat seluruh file dengan Prettier + Tailwind plugin |
| `npm run format:check`                                | Memverifikasi konsistensi format kode (cocok untuk CI)   |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Development Roadmap

- [x] **Fase 1:** Inisialisasi Angular 22.3 (Standalone + Zoneless), Angular Material 3 + Tailwind CSS v4, kerangka Clean Architecture (`core/`, `shared/`, `features/`), Environment config, dan Prettier formatter.
- [ ] **Fase 2:** Routing modern dengan Lazy Loading, App Shell responsif, dan Functional Route Guards (`CanActivateFn`).
- [ ] **Fase 3:** Integrasi REST API (`HttpClient`), Functional HTTP Interceptors (`HttpInterceptorFn`), autentikasi token JWT, dan _basic secure coding_.
- [ ] **Fase 4:** Manajemen state reaktif menggunakan Angular Signals (`signal`, `computed`, `toSignal`) + RxJS.
- [ ] **Fase 5:** Reactive Forms dengan validasi bisnis asuransi & UI responsif penuh.
- [ ] **Fase 6:** Cakupan unit testing komprehensif (Service, Guard, Interceptor, Component) menggunakan Jasmine & Karma.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Author

**hadidwirsty** — [GitHub](https://github.com/hadidwirsty)

Project Link: [https://github.com/hadidwirsty/angular-modern-starter](https://github.com/hadidwirsty/angular-modern-starter)
