# Kontribusi

Terima kasih sudah mau membantu Kyu.

## Persiapan

```bash
git clone https://github.com/keanuken/kyu-qms.git
cd kyu-qms
npm install        # sekaligus mengaktifkan hook commit di .githooks
cp .env.example .env
npm run dev
```

## Branch

- `main`: versi stabil.
- `dev`: pengembangan. Buat branch fitur dari `dev`, lalu ajukan pull request ke `dev`.

## Format commit

```
<tipe>: <judul singkat bahasa Indonesia, huruf kecil, maks 72 karakter>

<penjelasan apa yang berubah dan kenapa>
```

| Tipe | Untuk |
|---|---|
| `feat` | Fitur baru |
| `fix` | Perbaikan bug |
| `refactor` | Ubah struktur kode tanpa mengubah perilaku |
| `docs` | Dokumentasi |
| `test` | Tes |
| `chore` | Konfigurasi, dependency, hal kecil lain |
| `style` | Format kode (spasi, titik koma) |
| `perf` | Peningkatan performa |
| `build` / `ci` | Build dan pipeline |
| `revert` | Membatalkan commit sebelumnya |

Contoh:

```
feat: tambah batas kuota harian per layanan

Layanan bisa diberi daily_quota. Kalau tiket hari ini sudah mencapai
batas, ambil tiket ditolak dengan kode QUOTA_EXCEEDED.
```

Hook `commit-msg` akan menolak commit yang tidak sesuai format, dan juga menolak trailer `Co-Authored-By` atau atribusi AI. Kontributor dan author commit adalah manusia yang mengirim perubahan.

## Gaya kode

- Pola MVC: logika bisnis di model, controller tipis. Detail di [docs/arsitektur.md](docs/arsitektur.md).
- Pakai fungsi bawaan JavaScript (`Number()`, `String()`, `trim()`, `padStart()`, `Intl`, `URL`) dan `zod` untuk validasi. Regex dilarang secara default oleh ESLint.
- Nama kode dalam bahasa Inggris, komentar dan pesan untuk pengguna dalam bahasa Indonesia.
- Endpoint berubah? Perbarui `docs/openapi.yaml` dan `docs/api.md`.

Aturan lengkap ada di [CLAUDE.md](CLAUDE.md), yang juga dibaca oleh Claude Code.

## Sebelum pull request

```bash
npm run lint
npm test
```
