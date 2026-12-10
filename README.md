# Kyu

**Sistem antrian gratis untuk UMKM Indonesia. Cukup HP + TV yang sudah ada.**

Kyu (dibaca *"kyu"*) diambil dari kata *queue* (antrian), ditulis sesuai cara orang Indonesia mengucapkannya. Singkat, gampang diingat, gampang diketik.

Kyu dibuat untuk usaha yang butuh antrian rapi tapi tidak mau keluar jutaan rupiah untuk mesin antrian: klinik, apotek, bengkel, barbershop, cuci motor, restoran, kantor layanan, sampai loket pembayaran.

> **Status:** v0.1, backend API sudah bisa dipakai. Layar TV dan halaman admin sudah bisa dipakai. Halaman petugas dan halaman ambil tiket sedang dikerjakan.

## Kenapa Kyu?

- **Gratis dan open source.** Pasang di komputer sendiri, data tetap milik Anda.
- **Tanpa kiosk, tanpa printer, tanpa install aplikasi.** Kiosk dan printer thermal tetap didukung kalau memang punya.
- **Satu file database.** Memakai SQLite, jadi tidak perlu install atau setting server database.
- **Cocok untuk banyak jenis usaha.** "Loket" bisa berupa meja restoran, bay bengkel, kursi barber, atau ruang praktik.
- **Bisa disambungkan ke sistem lain.** REST API + webhook untuk POS, SIMRS, atau aplikasi kasir yang sudah ada.

## Cara pelanggan mendapat nomor antrian

| Cara | Cocok untuk | Yang dibutuhkan |
|---|---|---|
| **Petugas input** | Hampir semua UMKM | HP/laptop petugas |
| **Kartu antrian fisik** | Barbershop, bengkel | Kartu plastik bernomor |
| **Scan QR** | Pelanggan yang melek HP | QR ditempel di pintu/meja |
| **Kiosk** | Klinik, usaha menengah | Tablet/PC + printer thermal (opsional) |

Semua cara masuk ke antrian yang sama. Pelanggan yang scan QR bisa melihat posisi antriannya langsung dari HP.

## Alur singkat

1. Pelanggan mendapat nomor, misalnya **A-012**.
2. Petugas menekan **Panggil berikutnya** di loketnya.
3. Layar TV menampilkan nomor dan nama loket, lalu suara memanggil: *"Nomor antrian A-012, silakan ke Loket 2"*.
4. Petugas menandai pelanggan **dilayani**, lalu **selesai**. Kalau pelanggan tidak datang setelah dipanggil ulang, tiket bisa **dilewati**.
5. Kalau pelanggan perlu pindah layanan (misalnya dari Pendaftaran ke Pembayaran), tiket bisa **ditransfer** dengan nomor yang sama.
6. Nomor antrian kembali ke 001 otomatis setiap tengah malam. Untuk ganti shift di tengah hari, petugas atau admin bisa menekan **Reset antrean**: nomor berikutnya mulai lagi dari 001 dan nomor yang masih menunggu ditutup.

## Instalasi

### Kebutuhan

- [Node.js](https://nodejs.org) versi 20.19 atau lebih baru
- Git

Tidak perlu install database. Kyu membuat file SQLite sendiri di folder `data/`.

### Langkah

```bash
git clone https://github.com/keanuken/kyu-qms.git
cd kyu-qms
npm install
npm run build
cp .env.example .env
```

`npm run build` menyiapkan tampilan (layar TV, kiosk, halaman ambil tiket, petugas, admin). Cukup dijalankan sekali, dan diulang setiap kali update Kyu.

Buka file `.env`, lalu **ganti** `JWT_SECRET` dan `ADMIN_PASSWORD`.

Jalankan:

```bash
npm start
```

Kyu berjalan di `http://localhost:3000`. Semua tampilan dan API ada di satu port yang sama:

| Halaman | Alamat |
|---|---|
| Layar TV | `/tv` |
| Kiosk | `/kiosk` |
| Ambil tiket (QR) | `/ambil` |
| Lacak tiket | `/lacak/<publicId>` |
| Masuk (petugas dan admin) | `/login` |
| Petugas | `/petugas` |
| Admin | `/admin` |

Alamat `/` langsung membuka halaman masuk. Petugas dan admin masuk dari halaman yang sama lalu dibawa ke halaman petugas; setiap loket terbuka sebagai tab seperti tab browser, dan akun admin punya tab **Admin** di bar yang sama.

Kiosk cukup dibuka di tablet atau layar sentuh dalam mode layar penuh. Nomor keluar dengan satu sentuhan (kecuali layanan punya isian tambahan), lengkap dengan QR untuk memantau dari HP, dan layar kembali ke awal sendiri setelah 30 detik.

Saat pertama kali jalan, akun admin dibuat otomatis dari `ADMIN_USERNAME` dan `ADMIN_PASSWORD` di `.env`.

### Mau coba dengan data contoh?

```bash
npm run seed
npm start
```

Seeder membuat layanan *Pendaftaran*, *Pembayaran*, *Reservasi meja*, dua loket, dan akun petugas `petugas` / `petugas123`.

### Coba ambil tiket

```bash
curl -X POST http://localhost:3000/api/v1/tickets \
  -H "Content-Type: application/json" \
  -d '{"serviceId": 1, "customerName": "Siti"}'
```

### Pengaturan `.env`

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port server |
| `DB_STORAGE` | `./data/kyu.sqlite` | Lokasi file database |
| `TZ` | `Asia/Jakarta` | Zona waktu; nomor antrian reset tiap tengah malam waktu lokal |
| `JWT_SECRET` | - | **Wajib diganti**, wajib diisi jika `NODE_ENV=production` |
| `JWT_EXPIRES_IN` | `12h` | Masa berlaku login |
| `ADMIN_USERNAME` | `admin` | Akun admin pertama |
| `ADMIN_PASSWORD` | `admin123` | **Wajib diganti** |
| `VOICE_CLIPS_DIR` | `./data/suara` | Folder klip rekaman suara panggilan |
| `PIPER_BIN` | `piper` | Lokasi program Piper, misalnya `C:\piper\piper.exe` |
| `PIPER_VOICES_DIR` | `./data/piper` | Folder model suara Piper (`*.onnx` dan `*.onnx.json`) |
| `PIPER_CACHE_DIR` | `./data/tts-cache` | Folder cache file suara panggilan |

### Suara panggilan

Kyu bisa memanggil dengan tiga sumber suara, diatur di **Admin → Pengaturan → Suara panggilan**:

1. **Rekaman (disarankan).** Seperti mesin antrian di bank: suara penyiar direkam sekali per kata atau frasa, lalu Kyu menyambungnya untuk setiap panggilan. Daftar klip yang dibutuhkan (kalimat, huruf prefix, kata angka, dan nama loket) tampil di halaman Pengaturan lengkap dengan statusnya. Unggah satu per satu, atau sekaligus dengan nama file sesuai nama klip, misalnya `nomor-antrian.mp3`, `silakan-ke.mp3`, `a.mp3`, `nol.mp3`, `dua.mp3`, `loket-1.mp3`. Format apa pun yang bisa diputar browser diterima (mp3, m4a, wav) dan diseragamkan otomatis. Klip disimpan di `data/suara`.
2. **Piper.** TTS gratis yang jalan offline di komputer server. Lebih natural dari suara browser, tapi tidak terdengar seperti penyiar. Juga dipakai sebagai cadangan kalau ada klip rekaman yang belum lengkap.
3. **Suara browser.** Bawaan perangkat TV, biasanya terdengar seperti robot. Dipakai otomatis kalau dua sumber di atas gagal.

**Cara membaca nomor** (di halaman yang sama): bawaannya **per angka**, jadi `SB-001` dibaca "S B nol nol satu", persis seperti tulisan di layar, dan cukup merekam angka `nol` sampai `sembilan`. Pilihan **sebagai bilangan** membaca "S B satu" (perlu klip seperti `belas`, `puluh`, `ratus`); hindari pilihan ini kalau nama loket mirip kode tiket, misalnya `SB-1`.

Tips merekam: satu kata atau frasa per file, nada datar dan tempo sama di semua klip, tanpa jeda panjang di awal dan akhir (sunyi di ujung dipotong otomatis).

**Memasang Piper (opsional):**

1. Unduh Piper untuk sistem operasi Anda dari [halaman rilis Piper](https://github.com/rhasspy/piper/releases) (Windows: `piper_windows_amd64.zip`), lalu ekstrak, misalnya ke `C:\piper`.
2. Unduh model suara Bahasa Indonesia dari [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices/tree/main/id/id_ID/news_tts/medium): file `id_ID-news_tts-medium.onnx` **dan** `id_ID-news_tts-medium.onnx.json`. Taruh keduanya di folder `data/piper`.
3. Isi `.env`, misalnya `PIPER_BIN=C:\piper\piper.exe`, lalu jalankan ulang Kyu.

### Backup

Semua data ada di file `data/kyu.sqlite` dan klip rekaman di folder `data/suara`. Untuk backup, salin keduanya saat Kyu dimatikan. Folder `data/tts-cache` hanya cache suara Piper dan boleh dihapus.

## Untuk developer

- **Swagger UI:** buka `http://localhost:3000/docs` untuk mencoba semua endpoint langsung dari browser.
- **Spesifikasi OpenAPI:** `http://localhost:3000/docs/openapi.json` (sumber: [`docs/openapi.yaml`](docs/openapi.yaml)).
- [Penjelasan tiap REST API](docs/api.md)
- [Cara consume webhook dan verifikasi signature](docs/webhook.md)
- [Arsitektur, alur status tiket, dan ERD](docs/arsitektur.md)
- [Panduan kontribusi dan format commit](CONTRIBUTING.md)

```bash
npm run dev       # backend dengan auto-reload (port 3000)
npm run dev:web   # tampilan dengan hot reload (port 5173), API diteruskan ke port 3000
npm test          # jalankan tes
npm run lint      # cek gaya kode
```

Folder `web/` punya `package.json` sendiri. `npm install` di root otomatis ikut memasang dependency-nya.

Saat mengerjakan tampilan, jalankan `npm run dev` dan `npm run dev:web` bersamaan, lalu buka `http://localhost:5173/tv` (atau halaman lain). Di produksi cukup `npm run build` lalu `npm start`: Express menyajikan hasil build dari `web/dist`, tetap satu proses dan satu port.

**Stack backend:** Node.js, Express 5, Sequelize, SQLite, zod, Socket.IO, Swagger UI. Struktur kode memakai pola MVC.

**Stack tampilan:** React, Vite, React Router, Mantine (petugas dan admin), CSS Modules (layar TV, kiosk, halaman QR), socket.io-client. Browser lama di Smart TV / Android TV box didukung lewat `@vitejs/plugin-legacy`.

## Roadmap

- [x] REST API antrian, webhook, realtime, Swagger
- [x] Layar TV dengan suara panggilan (TTS bahasa Indonesia)
- [ ] Halaman petugas dengan shortcut keyboard
- [ ] Halaman ambil tiket via QR + lacak posisi antrian
- [x] Halaman admin (jalur persiapan, layanan, loket, petugas, pengaturan, webhook)
- [ ] Cetak tiket ke printer thermal (ESC/POS)
- [ ] Installer satu klik untuk Windows

## Lisensi

[AGPL-3.0](LICENSE). Bebas dipakai, dimodifikasi, dan dijalankan untuk usaha Anda. Kalau Anda memodifikasi Kyu lalu menyediakannya sebagai layanan untuk orang lain, kode modifikasinya wajib dibuka dengan lisensi yang sama.
