# Latihan Dependensi & Build — Standarisasi Coding Pertemuan 13

[![CI Pipeline](https://github.com/IchanZX1/latihan-dependensi-build/actions/workflows/ci.yml/badge.svg)](https://github.com/IchanZX1/latihan-dependensi-build/actions/workflows/ci.yml)

Repository starter untuk latihan **standar dependensi dan build**: pin versi runtime dan dependensi,
lockfile wajib di-commit, instalasi reproducible dengan `npm ci`, audit keamanan, multi-stage Docker
build, serta pipeline CI/CD di GitHub Actions.

## Prasyarat

- Node.js **20.11.1** (sesuai `.nvmrc`; jalankan `nvm use` jika memakai nvm)
- npm 10.x (bawaan Node.js 20.11.1)
- Git
- Docker (opsional untuk build dan menjalankan container secara lokal)

## Setup

```bash
nvm use
npm ci
```

> `package-lock.json` **wajib di-commit** dan tidak boleh dimasukkan ke `.gitignore`.
> Gunakan `npm ci` (bukan `npm install`) untuk instalasi reproducible berdasarkan lockfile.

## Menjalankan Aplikasi

```bash
npm start
# buka http://localhost:3000  atau  curl http://localhost:3000/
```

## Scripts

| Script | Perintah | Fungsi |
|---|---|---|
| `lint` | `npm run lint` | ESLint 8.57.0 untuk seluruh berkas JavaScript |
| `test` | `npm test` | Jest 29.7.0 (`--ci`), 2 test integrasi endpoint |
| `build` | `npm run build` | Validasi sintaks `index.js`, menyalin ke `dist/`, dan menulis `dist/build-info.json` |
| `start` | `npm start` | Menjalankan server Express pada port 3000 (atau `PORT`) |

## Dependensi yang Di-pin

| Komponen | Versi exact | Keterangan |
|---|---|---|
| Node.js | `20.11.1` | `.nvmrc`, `Dockerfile`, dan CI memakai versi yang sama |
| express | `4.22.3` | Runtime dependency; diperbaiki dari `4.18.2` yang memiliki 3 temuan high audit |
| eslint | `8.57.0` | Dev dependency untuk lint |
| jest | `29.7.0` | Dev dependency untuk test |

Semua versi ditulis **tanpa caret/tilde** dan dikunci di `package-lock.json`.

## Docker

```bash
docker build -t latihan-app:1.0.0 .
docker run --rm -p 3000:3000 latihan-app:1.0.0
```

Dockerfile memakai **multi-stage build**: stage `builder` menjalankan `npm ci` + `npm run build`,
sedangkan stage `runtime` hanya memasang dependensi produksi (`npm ci --omit=dev`), menyalin hasil build,
berjalan sebagai user non-root `node`, dan memiliki `HEALTHCHECK` ke `/health`.

## CI/CD (GitHub Actions)

Workflow `.github/workflows/ci.yml` (nama **CI Pipeline**) berjalan pada push ke `main`/`develop`
dan pull request ke `main`/`develop`, dengan `concurrency` untuk membatalkan run lama:

| No | Job | Peran | Dependensi |
|---|---|---|---|
| 1 | `build` — Lint, Test & Build | `npm ci`, `npm run lint`, `npm test`, `npm run build`, upload artifact `build-output` | — |
| 2 | `security-audit` — Security Audit | `npm audit --audit-level=high` | `needs: build` |
| 3 | `docker-build` — Docker Build | Build image multi-stage + smoke test container (`GET /`) | `needs: build` |
| 4 | `reproducible-check` — Reproducible Install Check | Dua kali `npm ci`, bandingkan checksum `node_modules` | independen |

Karena job 2 dan 3 memakai `needs: build`, kegagalan job `build` membuat keduanya **tidak dijalankan**
(fail fast). Versi Node selalu diambil dari `.nvmrc` melalui `actions/setup-node@v4`.

Dependabot (`.github/dependabot.yml`) aktif untuk ekosistem `npm` dan `docker` dengan jadwal `weekly`.

## Struktur Proyek

```text
latihan-dependensi-build/
├── .github/
│   ├── dependabot.yml
│   └── workflows/ci.yml
├── .dockerignore
├── .eslintrc.json
├── .gitignore
├── .nvmrc
├── Dockerfile
├── index.js
├── index.test.js
├── package-lock.json
├── package.json
├── README.md
└── scripts/build.js
```

## Hasil Verifikasi

- `npm ci` dua kali menghasilkan checksum `node_modules` identik (reproducible).
- `npm audit --audit-level=high` lulus tanpa temuan high/critical (sisa 22 moderate hanya pada
  devDependencies ESLint 8/Jest 29, tidak memengaruhi runtime).
- `npm run lint` bersih, `npm test` 2/2 lulus, `npm run build` menghasilkan `dist/index.js` dan
  `dist/build-info.json`.
- Pipeline GitHub Actions hijau dengan 4 job; build Docker dan smoke test `/` berhasil di runner.

## Latihan yang Bisa Dilakukan

1. **Lockfile** — perhatikan `package-lock.json` terbentuk dan ter-commit.
2. **Reproducible install** — hapus `node_modules`, jalankan `npm ci`, bandingkan hasil.
3. **Audit keamanan** — jalankan `npm audit`, perbaiki temuan high/critical (lihat riwayat express).
4. **Build Docker** — build image lalu jalankan container, cek endpoint `/`.
5. **Pin versi** — ubah versi dependency menjadi rentang (`^`) lalu bandingkan dengan versi exact.
