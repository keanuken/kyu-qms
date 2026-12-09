# Aturan pengembangan Kyu

Dokumen ini wajib diikuti setiap kali mengubah kode di repo ini, termasuk oleh AI (Claude Code).

## Larangan keras: atribusi AI

- **DILARANG** menambahkan `Co-Authored-By`, `Claude-Session`, "Generated with Claude Code", atau bentuk atribusi Claude/Anthropic lain di commit message, deskripsi PR, README, maupun file mana pun.
- **DILARANG** menambahkan Claude/AI sebagai contributor atau author.
- Commit selalu memakai identitas git pemilik repo. Jangan mengubah `user.name` / `user.email`.
- Hook `.githooks/commit-msg` akan menolak commit yang melanggar aturan ini. Jangan pernah memakai `--no-verify`.

## Format commit

```
<tipe>: <judul singkat bahasa Indonesia, huruf kecil, maks 72 karakter>

<isi: jelaskan APA yang berubah dan KENAPA, bahasa Indonesia, boleh berupa poin>
```

Tipe: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `style`, `perf`, `build`, `ci`, `revert`.

Contoh:

```
fix: cegah dua loket memanggil tiket yang sama

Status tiket sekarang diubah dengan UPDATE bersyarat status = 'waiting'.
Kalau baris yang berubah 0, artinya tiket sudah diambil loket lain,
jadi sistem lanjut ke tiket berikutnya.
```

Satu commit = satu perubahan logis. Jangan gabungkan fitur baru dengan refactor yang tidak berhubungan.

## Arsitektur: MVC

```
src/
  models/        M: definisi tabel + logika bisnis (static method di model)
  controllers/   C: terima request, validasi, panggil model, kirim response
  routes/        pemetaan URL ke controller
  validators/    skema zod untuk body/query
  middlewares/   auth, validasi, error handler
  services/      infrastruktur saja: webhook, realtime (Socket.IO), waktu
web/             V: tampilan React + Vite (package.json sendiri), lihat bagian UI
```

- Controller tipis. Logika antrian (generate nomor, panggil, transfer) ada di model `Ticket`.
- Jangan membuat layer baru (repository, use case, DTO, dsb.) tanpa diskusi.

## Gaya kode

- Pakai fungsi bawaan JavaScript/library untuk normalisasi dan konversi: `Number()`, `String()`, `.trim()`, `.padStart()`, `.toLowerCase()`, `Intl.NumberFormat`, `Intl.DateTimeFormat`, `URL`, `zod`.
- **Regex dilarang secara default** (dicek ESLint). Kalau benar-benar perlu, tulis `// eslint-disable-next-line no-restricted-syntax` beserta alasannya.
- Jangan membuat abstraksi sebelum dipakai minimal 2 kali. Tidak ada folder `utils/` atau `helpers/` berisi fungsi tunggal.
- Komentar hanya untuk menjelaskan *kenapa*, bukan *apa*.
- Nama variabel, fungsi, kolom, dan endpoint dalam bahasa Inggris. Komentar, dokumentasi, pesan error untuk user, dan commit dalam bahasa Indonesia.
- Jangan menambah dependency baru tanpa alasan jelas. Cek dulu apakah Node.js/Express/Sequelize sudah punya fiturnya.

## Database

- SQLite lewat Sequelize. Hindari raw SQL kecuali ada alasan performa.
- Pembuatan nomor antrian dan perubahan status tiket wajib di dalam transaksi.
- Data spesifik bisnis (pax, plat nomor, dsb.) masuk ke `tickets.attributes` (JSON) berdasarkan `services.form_fields`. Jangan menambah kolom khusus satu jenis usaha.

## Dokumentasi wajib ikut diperbarui

- Ubah/tambah endpoint: perbarui `docs/openapi.yaml` dan `docs/api.md`.
- Ubah event atau payload webhook: perbarui `docs/webhook.md`.
- Ubah tabel: perbarui ERD di `docs/arsitektur.md`.

## UI

### Stack dan struktur

- React + Vite + React Router, ada di `web/` dengan `package.json` sendiri. Dependency tampilan dipasang di `web/`, bukan di root.
- Multi-page: `tv.html`, `kiosk.html`, `ticket.html` (`/ambil`, `/lacak/:publicId`), `app.html` (`/petugas`, `/admin`). Peta URL ada di `web/pages.json`. Tambah halaman baru = tambah entri di sana.
- Mantine **hanya** untuk petugas dan admin (lewat `app.html`). Jangan import Mantine dari `src/pages/tv`, `kiosk`, atau `ticket`.
- Layar TV, kiosk, dan halaman QR pakai CSS Modules sendiri.
- Realtime pakai `socket.io-client`. Ambil data pakai `fetch`, jangan tambah library data fetching dulu.

### Browser lama (layar TV, kiosk, halaman QR)

Batas bawah: **Chrome 49** (di bawah itu CSS custom properties belum ada). Bundle JS sudah diturunkan oleh `@vitejs/plugin-legacy`, tapi CSS tidak bisa ditambal dengan polyfill. Di CSS ketiga halaman ini:

- Layout pakai flexbox dengan `margin` untuk jarak. CSS Grid dan `gap` belum ada di Chrome 49.
- Jangan pakai `aspect-ratio`, `:is()`, `:where()`, `:has()`, `min()`/`max()`/`clamp()`, satuan `dvh`/`svh`/`lvh`, dan container queries.
- Ukuran yang mengikuti layar pakai `vh`/`vw` biasa.

### Desain

- Untuk UI aplikasi (admin, petugas, layar TV, kiosk), pakai skill **impeccable**.
- Skill **hallmark** hanya untuk landing page/halaman promosi produk.
- Jangan memakai kedua skill dalam satu tugas yang sama.
- Layar TV: angka besar (30–40% tinggi layar), latar gelap, `font-variant-numeric: tabular-nums`, tanpa animasi geser.
- Prefix layanan hindari huruf `O` dan `I` (mirip `0` dan `1`).

## Sebelum commit

```
npm run lint
npm test
```

Keduanya harus lolos.
