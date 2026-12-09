# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Pelanggan yang menunggu** di ruang tunggu UMKM Indonesia (klinik, apotek, bengkel, barbershop, cuci motor, restoran, kantor layanan, loket pembayaran). Mereka memegang nomor seperti `A-012` dan hanya ingin tahu: sudah giliran saya belum, dan harus ke loket mana. Usia dan kemampuan membaca beragam, termasuk lansia di klinik.
- **Petugas** yang memanggil, melayani, mentransfer, dan menyelesaikan tiket dari HP atau laptop, sering sambil melayani pelanggan.
- **Pemilik usaha / admin** yang mengatur layanan, loket, petugas, dan pengaturan usaha.

## Product Purpose

Kyu adalah sistem antrian gratis dan open source untuk UMKM Indonesia yang berjalan dengan perangkat yang sudah ada: HP dan TV. Tujuannya membuat antrian rapi tanpa membeli mesin antrian seharga jutaan rupiah. Berhasil berarti pelanggan tidak perlu bertanya "sudah sampai nomor berapa?", dan petugas cukup menekan satu tombol untuk memanggil berikutnya.

## Positioning

Dipasang di komputer sendiri (satu proses, satu port, satu file SQLite), data milik usaha sendiri, tanpa kiosk, printer, atau aplikasi yang harus di-install. "Loket" bisa berupa meja restoran, bay bengkel, kursi barber, atau ruang praktik. Semua cara mendapat nomor (petugas input, kartu fisik, scan QR, kiosk) masuk ke satu antrian yang sama.

## Operating Context

- Layar TV publik di ruang tunggu, dilihat sekilas dari jarak jauh. Ukuran dan orientasi **dinamis**: TV landscape, TV/monitor portrait, maupun monitor kecil/tablet. Layout harus menyesuaikan diri, bukan mengasumsikan satu bentuk.
- Umumnya **1–4 loket** tampil sekaligus di satu layar.
- Layar TV memanggil dengan suara (TTS bahasa Indonesia) memakai template `ttsTemplate`, misalnya "Nomor antrian A-012, silakan ke Loket 2".
- Perangkat layar sering Smart TV atau Android TV box murah dengan browser lama. Batas bawah: Chrome 49.
- Pelanggan yang scan QR memakai HP sendiri dengan internet seluler Indonesia yang naik-turun.
- Petugas bekerja sambil melayani orang, jadi aksi harus cepat dan bisa lewat shortcut keyboard.

## Capabilities and Constraints

- Backend: REST API, webhook, Socket.IO realtime, Swagger. Status tiket: waiting → called → serving → done, plus skipped dan transferred. Transfer memakai kode yang sama.
- `GET /api/v1/display` memberi semua data layar TV sekaligus: titik layanan dengan tiket yang sedang dipanggil/dilayani, jumlah antrian per layanan, 6 panggilan terakhir, `businessName`, `ttsTemplate`. Update berikutnya lewat event Socket.IO.
- Payload realtime tidak berisi data pribadi (tanpa nama dan nomor HP), karena layar publik ikut mendengarkannya. Layar TV tidak boleh menampilkan nama atau nomor HP pelanggan.
- Prefix layanan 1–3 huruf A–Z, tanpa `O` dan `I` (mirip `0` dan `1`).
- Pengaturan usaha: `businessName`, `logoUrl`, `ttsVoice`, `ttsTemplate`, `printerWidth`.
- Stack tampilan: React + Vite di `web/`, multi-page. CSS untuk TV, kiosk, dan halaman QR harus jalan di Chrome 49 (tanpa CSS Grid, `gap`, `clamp()`, dsb.; lihat `CLAUDE.md`).
- Belum diputuskan: cetak tiket ESC/POS, installer Windows.

## Brand Commitments

- Nama produk: **Kyu**, dari kata *queue*, ditulis sesuai cara orang Indonesia mengucapkannya.
- Bahasa antarmuka: Bahasa Indonesia yang lugas dan sehari-hari.
- **Di layar publik, identitas yang tampil adalah usaha pelanggan** (`businessName`, `logoUrl`), bukan Kyu. Kyu paling banyak muncul sebagai kredit kecil.
- Aturan layar TV yang sudah mengikat (dari `CLAUDE.md`): angka besar (30–40% tinggi layar), latar gelap, `font-variant-numeric: tabular-nums`, tanpa animasi geser.

## Evidence on Hand

- Data demo dari `npm run seed`: layanan *Pendaftaran*, *Pembayaran*, *Reservasi meja*, dua loket, akun petugas `petugas` / `petugas123`.
- Belum ada logo Kyu, testimoni, pelanggan, atau angka adopsi. Jangan dikarang.

## Product Principles

1. **Terbaca dari ujung ruangan.** Informasi publik harus bisa dipahami sekilas dari jauh oleh siapa pun, termasuk lansia.
2. **Pakai yang sudah ada.** HP, TV, dan browser lama adalah kondisi normal, bukan kasus pinggiran.
3. **Usaha pelanggan yang tampil, Kyu yang bekerja di belakang.**
4. **Satu aksi per momen.** Petugas menekan satu tombol, pelanggan melihat satu angka.
5. **Data pelanggan tidak bocor ke layar publik.**

## Accessibility & Inclusion

- Kontras tinggi dan ukuran angka besar untuk layar publik yang dilihat dari jauh.
- Panggilan selalu muncul dua kali sekaligus: suara (TTS) dan tampilan. Pelanggan yang tuli atau berada di ruangan bising tetap bisa melihat panggilan, dan yang tidak melihat layar tetap bisa mendengarnya.
