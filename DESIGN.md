---
name: Kyu
description: Layar publik antrian bergaya rambu petunjuk jurusan, terbaca dari ujung ruang tunggu.
colors:
  ground: "#062a1b"
  panel: "#0a6a42"
  line: "#ffffff"
  ink: "#ffffff"
  ink-soft: "#cfe6d8"
  ink-faint: "#8fb8a0"
  rule: "rgba(255, 255, 255, 0.28)"
  warn: "#ffc72c"
typography:
  display:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "34vh"
    fontWeight: 800
    lineHeight: 0.86
    letterSpacing: "-0.015em"
    fontFeature: "'tnum' 1"
  headline:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "10.5vmin"
    fontWeight: 800
    lineHeight: 1.05
  title-code:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "9vmin"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "'tnum' 1"
  title:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "4.6vmin"
    fontWeight: 800
    lineHeight: 1.1
    fontFeature: "'tnum' 1"
  body-large:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "3.6vmin"
    fontWeight: 600
    lineHeight: 1.15
  body:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "3.2vmin"
    fontWeight: 600
  label-strong:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "2.6vmin"
    fontWeight: 800
  label:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "2.4vmin"
    fontWeight: 600
  label-tag:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "2.2vmin"
    fontWeight: 800
    letterSpacing: "0.04em"
rounded:
  sign: "2.4vmin"
  sign-face: "1.8vmin"
  button: "1vmin"
  pill: "0.8vmin"
  tag: "0.7vmin"
  plate: "0.6vmin"
spacing:
  sign-inset: "0.7vmin"
  sign-gutter: "1.8vmin"
  column-gutter: "2.4vmin"
  header-gap: "2.2vmin"
  page-x: "3vmin"
components:
  sign:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.sign}"
    padding: "{spacing.sign-inset}"
  sign-face:
    textColor: "{colors.ink}"
    rounded: "{rounded.sign-face}"
    padding: "2.2vmin 3vmin"
  sign-face-hero:
    textColor: "{colors.ink}"
    rounded: "{rounded.sign-face}"
    padding: "3vmin 4vmin 2.4vmin"
  sign-face-point:
    textColor: "{colors.ink}"
    rounded: "{rounded.sign-face}"
    padding: "1.6vmin 2.4vmin"
  sign-face-point-compact:
    textColor: "{colors.ink}"
    rounded: "{rounded.sign-face}"
    padding: "1.1vmin 1.8vmin"
  tag-calling:
    backgroundColor: "{colors.warn}"
    textColor: "{colors.ground}"
    typography: "{typography.label-tag}"
    rounded: "{rounded.tag}"
    padding: "0.6vmin 1.2vmin 0.3vmin"
  tag-serving:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label-tag}"
    rounded: "{rounded.tag}"
    padding: "0.6vmin 1.2vmin 0.3vmin"
  prefix-plate:
    backgroundColor: "{colors.line}"
    textColor: "{colors.panel}"
    rounded: "{rounded.plate}"
    padding: "0.6vmin 0.8vmin 0.3vmin"
    width: "5.2vmin"
  button-sound:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.label-strong}"
    rounded: "{rounded.button}"
    padding: "0.9vmin 2vmin 0.6vmin"
  button-sound-hover:
    backgroundColor: "{colors.line}"
    textColor: "{colors.panel}"
  status-offline:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.6vmin 1.6vmin 0.3vmin"
---

# Design System: Kyu

## Overview

**Creative North Star: "Rambu Petunjuk Jurusan"**

Setiap panggilan diperlakukan seperti rambu petunjuk jurusan di jalan raya: kode antrian adalah "tujuan", panah dan nama loket adalah "arah". Latar ruang adalah hijau rambu yang sangat gelap, dan di atasnya berdiri panel-panel hijau rambu dengan bingkai garis putih di bagian dalam dan sudut membulat. Semua huruf putih, Overpass tebal (turunan Highway Gothic), sehingga layar terbaca seperti papan jalan: satu informasi besar, satu arah jelas, baris-baris kecil di bawahnya seperti baris jarak.

Dunia ini sengaja menolak bentuk standar mesin antrian, yaitu grid kartu navy berisi angka dan label kecil. Kepadatannya rendah dan hierarkinya kasar: satu kode raksasa (sekitar sepertiga tinggi layar), lalu nama loket, lalu sisanya. Warna hampir tunggal; hierarki dibangun lewat ukuran, ketebalan, dan tiga tingkat putih, bukan lewat warna tambahan. Kuning rambu peringatan disimpan untuk satu makna saja: "sedang dipanggil". Setiap panggilan baru hadir dua kali sekaligus, sebagai kedipan kuning pada bingkai dan sebagai chime + suara TTS.

Batasan teknis adalah bagian dari dunia ini, bukan pengecualian: CSS harus jalan di Chrome 49 (Smart TV dan TV box murah), jadi tata letak murni flexbox + `margin`, ukuran memakai satuan viewport, dan font dipasang sebagai file statis per ketebalan.

**Cakupan.** Dunia ini mengatur permukaan publik: layar TV (`web/src/pages/tv/`, satu-satunya permukaan yang sudah dibangun), dan ditujukan juga untuk kiosk dan halaman QR pelanggan (`/ambil`, `/lacak/:publicId`). Ketiganya memakai CSS Modules sendiri.

**Keputusan terbuka: petugas dan admin.** Halaman petugas dan admin (`app.html`) memakai Mantine. Halaman itu sebaiknya hanya mewarisi palet dan tipografi di bagian yang masuk akal (misalnya warna utama tema Mantine dari `panel`, Overpass untuk judul), bukan bentuk rambu, kode raksasa, atau aturan Chrome 49. Seberapa jauh warisan itu (tema Mantine kustom, mode gelap atau terang, pemakaian `warn` untuk status "dipanggil" di daftar tiket) belum diputuskan dan belum ada buktinya di kode. Jangan menurunkan aturan dari dokumen ini ke Mantine sebelum keputusan itu diambil.

**Key Characteristics:**
- Panel hijau rambu bergaris putih di dalam, di atas latar hijau sangat gelap.
- Satu kode raksasa per layar, dipasangkan dengan panah SVG dan nama loket.
- Overpass 600/800 saja, angka tabular di mana pun.
- Kuning hanya berarti "sedang dipanggil".
- Semua ukuran mengikuti layar (`vmin`, kode utama `vh`), satu susunan untuk landscape, portrait, dan monitor kecil.
- Panggilan selalu terlihat dan terdengar.

## Colors

Palet rambu jalan: dua hijau untuk ruang dan papan, putih untuk garis dan huruf, satu kuning peringatan.

### Primary
- **Hijau Papan Rambu** (`panel`, #0a6a42): permukaan setiap rambu (panel utama, rambu loket, rambu menunggu), latar tombol suara dan pil status koneksi, serta warna huruf di pelat prefix putih. Putih di atasnya mencapai 6,66:1.

### Tertiary
- **Kuning Rambu Peringatan** (`warn`, #ffc72c): hanya untuk status "sedang dipanggil": bingkai dan cincin dalam rambu yang memanggil, label `DIPANGGIL`, dan kedipan panggilan baru. Teks di atas kuning memakai `ground` (9,93:1).

### Neutral
- **Hijau Malam** (`ground`, #062a1b): latar seluruh halaman dan ruang di antara rambu; juga warna huruf di atas kuning.
- **Putih Garis** (`line`, #ffffff): bingkai garis di dalam rambu, garis tombol dan pil, dan latar pelat prefix. Nilainya sama dengan `ink`, tetapi perannya berbeda: `line` adalah material rambu, `ink` adalah huruf.
- **Putih Huruf** (`ink`, #ffffff): kode, nama loket, nama usaha, jam, jumlah menunggu.
- **Putih Redup** (`ink-soft`, #cfe6d8): informasi kedua: nama layanan di bawah tujuan, tanggal, judul "Menunggu", satuan "orang", nama loket di daftar sebelumnya, label `DILAYANI`. 5,06:1 di atas `panel`.
- **Putih Samar** (`ink-faint`, #8fb8a0): informasi ketiga di atas `ground`, saat ini hanya kredit "Antrian oleh Kyu" (7,04:1). Di atas `panel` hanya 3,02:1, jadi label kecil di dalam rambu ("Belum ada", "Sebelumnya") memakai `ink-soft`.
- **Garis Pemisah** (`rule`, rgba(255, 255, 255, 0.28)): garis tipis pemisah baris di dalam rambu (daftar menunggu, batas daftar "Sebelumnya").

### Named Rules
**The Kuning Hanya Dipanggil Rule.** `warn` hanya menandai tiket berstatus dipanggil: bingkai, cincin dalam, label `DIPANGGIL`, dan kedipan. Tidak untuk dekorasi, aksen, atau tombol. Satu-satunya pemakaian lain di build adalah warna seleksi teks.

**The Hijau Satu Keluarga Rule.** Tidak ada warna permukaan selain `ground` dan `panel`. Hierarki dibuat dengan `ink`, `ink-soft`, `ink-faint`, bukan dengan hue baru.

**The Samar Hanya Besar Rule.** `ink-faint` di atas `panel` hanya dipakai untuk teks besar (minimal sekitar 24px di layar sebenarnya); untuk label kecil di dalam rambu pakai `ink-soft`.

## Typography

**Display Font:** Overpass (dengan Arial Narrow, sans-serif)
**Body Font:** Overpass (dengan Arial Narrow, sans-serif)

**Character:** Satu keluarga, dua ketebalan. Overpass adalah turunan Highway Gothic, huruf rambu jalan Amerika, jadi kode dan nama loket langsung terbaca sebagai papan jalan. 800 untuk semua yang harus dibaca dari jauh, 600 untuk sisanya.

Font dipasang lokal dari `web/src/pages/tv/fonts/` sebagai dua file woff2 statis subset latin (600 dan 800, OFL 1.1, sumber dicatat di `SUMBER.md`), karena Chrome 49 belum mendukung variable font. Seluruh halaman memakai `font-variant-numeric: tabular-nums` plus `font-feature-settings: 'tnum' 1` sebagai cadangan untuk browser lama.

### Hierarchy
- **Display** (800, 34vh, 0.86, -0.015em): kode antrian terakhir dipanggil di rambu utama. Ukurannya adalah batas atas; skrip `useFitText` mengecilkannya sampai pas di lebar rambu tanpa pernah melebihi 34% tinggi layar.
- **Headline** (800, 10.5vmin, 1.05): nama loket tujuan di samping panah. Juga di-fit ke lebar, dengan batas bawah 6vmin; di bawah batas itu teks boleh turun ke baris kedua (maksimal dua baris).
- **Title Code** (800, 9vmin, 1): kode aktif di rambu loket; 5.6vmin saat rambu loket tersusun dua kolom (3 loket atau lebih).
- **Title** (800, 4.6vmin, 1.1): nama usaha dan jam di strip atas. Jumlah menunggu memakai ketebalan dan peran yang sama pada 4.2vmin.
- **Body Large** (600, 3.6vmin, 1.15): nama loket di rambu loket (maksimal dua baris), teks "Belum ada". Nama layanan di bawah tujuan memakai 3.8vmin dengan `ink-soft`.
- **Body** (600, 3.2vmin): baris daftar menunggu dan daftar panggilan sebelumnya.
- **Label Strong** (800, 2.6vmin): tombol suara. Pil status koneksi memakai 2.4vmin, pelat prefix 2.8vmin, keduanya 800.
- **Label** (600, 2.4vmin): label "Sebelumnya", satuan "orang"; tanggal 2.2vmin dan judul "Menunggu" 2.6vmin ada di rentang yang sama.
- **Label Tag** (800, 2.2vmin, 0.04em, huruf kapital): label status `DIPANGGIL` / `DILAYANI`.

### Named Rules
**The Dua Ketebalan Rule.** Hanya 600 dan 800. Tidak ada 400, tidak ada 700, tidak ada variable font.

**The Angka Tabular Rule.** Semua angka tabular, supaya kode dan jumlah tidak bergeser lebar saat berganti.

**The Teks Mengisi Rambu Rule.** Kode utama dan nama tujuan tidak berukuran tetap: keduanya dibesarkan sampai memenuhi lebar rambu, dengan batas atas (dan untuk tujuan, batas bawah). Ukuran di token adalah batas atas, bukan nilai pasti.

## Layout

Tata letak sepenuhnya flexbox + `margin`, tanpa CSS Grid, `gap`, `clamp()`, `min()`/`max()`, atau `aspect-ratio`, karena batas bawahnya Chrome 49. Semua ukuran memakai `vmin` supaya proporsinya sama di landscape dan portrait; hanya kode utama memakai `vh` karena aturan proyek mengikatnya ke 30–40% tinggi layar. `calc()` dipakai untuk lebar dua kolom (`calc(50% - 0.9vmin)`).

- **Halaman:** satu kolom setinggi 100vh tanpa scroll, padding 2.4vmin atas, 3vmin samping (`page-x`), 1.8vmin bawah. Strip atas (logo + nama usaha di kiri, jam + tanggal di kanan) berjarak 2.2vmin (`header-gap`) dari isi. Kaki halaman memuat tombol suara di kiri dan kredit di kanan.
- **Landscape:** rambu utama di kiri mengambil 62 bagian lebar, kolom samping 38 bagian, dipisah 2.4vmin (`column-gutter`). Kolom samping berisi rambu loket di atas, rambu menunggu mengisi sisa tinggi.
- **Portrait** (`@media (orientation: portrait)`): rambu utama di atas mengisi sisa tinggi; rambu loket dua kolom di bawahnya; rambu menunggu paling bawah.
- **Jumlah loket menentukan susunan, bukan ukuran layar:** satu loket, rambu loket disembunyikan karena hanya mengulang rambu utama; dua loket, ditumpuk satu kolom; tiga atau lebih, dua kolom kompak dengan jarak 1.8vmin antar kolom dan 1.4vmin antar baris.
- **Jarak antar rambu:** 1.8vmin (`sign-gutter`). Jarak dari tepi panel ke garis putih: 0.7vmin (`sign-inset`).
- **Teks panjang:** nama usaha dan nama layanan dipotong satu baris dengan elipsis; nama loket di rambu loket dipotong di dua baris; daftar "Sebelumnya" membungkus ke baris berikutnya.

### Named Rules
**The Tanpa Grid Rule.** Flexbox, `margin`, `calc()`, dan satuan `vh`/`vw`/`vmin` biasa. Tidak ada fitur layout yang tidak dikenal Chrome 49.

**The Satu Layar Rule.** Halaman publik tidak pernah scroll; isi yang berlebih dipotong di dalam rambunya, bukan mendorong layar.

## Elevation & Depth

Hampir datar. Kedalaman datang dari kontras dua hijau (papan terang di atas latar gelap), bukan dari lapisan bayangan. Setiap rambu membawa satu bayangan jatuh yang lembut agar papan terasa berdiri sedikit di depan latar; selain itu tidak ada tingkat elevasi lain.

### Shadow Vocabulary
- **Bayangan papan** (`box-shadow: 0 1.2vmin 3vmin rgba(0, 0, 0, 0.35)`): di bawah setiap rambu. Satu nilai untuk semua ukuran rambu.
- **Cincin panggilan** (`box-shadow: inset 0 0 0 0.9vmin #ffc72c`): di dalam bingkai rambu utama saat sedang memanggil, menebalkan garis kuning. Ini penanda status, bukan elevasi.

### Named Rules
**The Satu Bayangan Rule.** Rambu punya satu bayangan jatuh yang sama; elemen di dalam rambu (label, pelat, tombol) datar.

## Shapes

Bentuk rambu jalan: persegi panjang bersudut membulat dengan garis putih di bagian dalam. Panel luar membulat 2.4vmin (`sign`), garis dalamnya 1.8vmin (`sign-face`), sehingga dua lengkungan sejajar seperti papan rambu sungguhan. Ketebalan garis bertingkat sesuai peran: bingkai rambu 0.5vmin, garis tombol dan pil 0.4vmin, pemisah "Sebelumnya" 0.3vmin, garis label `DILAYANI` 0.25vmin, pemisah baris menunggu 0.2vmin. Elemen kecil di dalam rambu memakai sudut yang makin kecil: tombol 1vmin, pil 0.8vmin, label status 0.7vmin, pelat prefix 0.6vmin.

Panah digambar sebagai satu path SVG (viewBox 120×80, ekor persegi dan kepala segitiga, `fill: currentColor`), dipakai besar (13×8.6vmin) di rambu utama dan kecil (3×2vmin) di daftar sebelumnya.

### Named Rules
**The Garis Dalam Rule.** Setiap permukaan informasi adalah rambu: panel `panel`, jarak 0.7vmin, lalu garis `line` 0.5vmin dengan sudut lebih kecil dari panel. Tidak ada kartu tanpa garis dalam.

**The Panah Rambu Rule.** Arah selalu digambar dengan path SVG panah rambu, tidak pernah dengan karakter "→" atau ikon font.

**The Baseline Optis Rule.** Overpass duduk tinggi di dalam kotaknya, jadi pil, label, pelat, dan tombol memakai padding atas lebih besar dari bawah (misalnya 0.6vmin / 0.3vmin) agar huruf terlihat tepat di tengah.

## Components

### Rambu (Sign)
Komponen dasar semua permukaan.
- **Shape:** panel `panel` membulat 2.4vmin, padding 0.7vmin, di dalamnya muka rambu dengan garis putih 0.5vmin membulat 1.8vmin.
- **Padding muka:** standar 2.2vmin 3vmin; rambu utama 3vmin 4vmin 2.4vmin; rambu loket 1.6vmin 2.4vmin; rambu loket kompak 1.1vmin 1.8vmin.
- **Memanggil:** garis berubah menjadi `warn`. Di rambu utama ditambah cincin dalam kuning 0.9vmin.

### Rambu Utama (signature)
Kode terakhir dipanggil (Display) di bagian atas, lalu baris panah + nama loket (Headline), nama layanan (`ink-soft`), dan di dasar rambu daftar "Sebelumnya" (maksimal tiga panggilan: kode tebal, panah kecil, nama loket `ink-soft`) di atas garis pemisah `rule`. Saat kosong: "Belum ada panggilan" dan ajakan mengambil nomor.
- **Kedipan panggilan baru:** garis dan cincin bergantian kuning ↔ putih/hijau setiap 0.5 detik dengan `steps(1, end)`, 8 kali (4 detik). Dua nama keyframe identik dipakai bergantian supaya kedipan mulai ulang di setiap panggilan. Status "memanggil" bertahan 10 detik setelah event. Dimatikan saat `prefers-reduced-motion: reduce`. Tidak ada animasi geser atau fade.
- **Suara:** chime dua nada sinus (659,25 Hz lalu 523,25 Hz, jeda 0,45 detik) diikuti TTS bahasa Indonesia dengan kecepatan 0,9; kode "A-012" diucapkan "A 12". Panggilan diantrikan, tidak saling memotong.

### Rambu Loket
Nama loket (Body Large, maksimal dua baris) di atas, lalu kode aktif (Title Code) dan label status; jika tidak ada tiket, "Belum ada" dalam `ink-soft`.

### Label Status (Chips)
- **`DIPANGGIL`:** latar `warn`, huruf `ground`, Label Tag kapital, sudut 0.7vmin.
- **`DILAYANI`:** tanpa latar, garis 0.25vmin `ink-soft`, huruf `ink-soft`.

### Rambu Menunggu
Judul "Menunggu" (`ink-soft`), lalu baris per layanan seperti baris jarak di rambu jurusan: pelat prefix, nama layanan (Body, elipsis), jumlah (800, 4.2vmin), satuan "orang" (`ink-soft`). Baris dipisah garis `rule` 0.2vmin, kecuali baris pertama.
- **Pelat prefix:** latar `line`, huruf `panel` 800 2.8vmin, lebar minimal 5.2vmin, rata tengah, sudut 0.6vmin. Pelat melebar untuk prefix tiga huruf.

### Buttons
Hanya satu tombol di layar TV: "Tekan OK atau klik di sini untuk menyalakan suara panggilan", tampil hanya selama browser belum mengizinkan audio. Tombol Enter/OK di remote TV juga menyalakannya.
- **Shape:** sudut 1vmin, garis putih 0.4vmin.
- **Default:** latar `panel`, huruf `ink`, Label Strong, padding 0.9vmin 2vmin 0.6vmin.
- **Hover / Focus:** dibalik, latar `line` dan huruf `panel`, tanpa outline (pembalikan warna adalah penanda fokusnya). Setelah suara aktif, kursor disembunyikan di seluruh halaman.

### Pil Status Koneksi
"Koneksi terputus, menyambung ulang…" di strip atas antara nama usaha dan jam, hanya saat Socket.IO terputus. Latar `panel`, garis putih 0.4vmin, sudut 0.8vmin, 800 2.4vmin. Berbentuk rambu mini, bukan peringatan kuning, karena kuning milik status panggilan.

### Strip Atas dan Kaki
Logo usaha (tinggi 6.5vmin, lebar maksimal 20vmin, `object-fit: contain`) dan nama usaha (Title) di kiri; jam (Title) dan tanggal (2.2vmin `ink-soft`) rata kanan. Kredit "Antrian oleh Kyu" kecil (1.9vmin, `ink-faint`) di kanan bawah: identitas yang tampil adalah usaha pelanggan, bukan Kyu.

## Do's and Don'ts

### Do:
- **Do** bungkus setiap blok informasi publik sebagai rambu: panel `panel` (#0a6a42) sudut 2.4vmin, jarak 0.7vmin, garis putih 0.5vmin sudut 1.8vmin.
- **Do** simpan `warn` (#ffc72c) untuk status dipanggil saja, dengan huruf `ground` (#062a1b) di atasnya.
- **Do** pakai Overpass 600/800 dari file woff2 statis lokal dan angka tabular di semua angka.
- **Do** buat kode antrian sebesar mungkin: 30–40% tinggi layar, di-fit ke lebar rambu.
- **Do** gambar panah sebagai path SVG panah rambu dengan `fill: currentColor`.
- **Do** ukur dengan `vmin` (dan `vh` untuk kode utama), susun dengan flexbox + `margin`, dan uji landscape, portrait, serta monitor kecil (1024×600).
- **Do** tampilkan setiap panggilan dua kali sekaligus: kedipan kuning bertahap dan chime + TTS.
- **Do** tampilkan nama dan logo usaha pelanggan sebagai identitas; Kyu hanya kredit kecil.

### Don't:
- **Don't** kembali ke bentuk mesin antrian standar: grid kartu navy berisi angka dan label kecil.
- **Don't** pakai CSS Grid, `gap`, `clamp()`, `min()`/`max()`, `aspect-ratio`, `:is()`/`:where()`/`:has()`, satuan `dvh`/`svh`/`lvh`, atau container query di TV, kiosk, dan halaman QR.
- **Don't** pakai animasi geser atau fade untuk panggilan; kedipan bertahap (`steps`) adalah satu-satunya gerak, dan mati saat reduced motion.
- **Don't** pakai karakter "→" atau ikon font untuk arah.
- **Don't** tambahkan warna permukaan atau aksen baru di luar dua hijau, putih, dan kuning.
- **Don't** pakai `warn` untuk dekorasi, tombol, atau peringatan non-panggilan (status koneksi memakai rambu mini hijau).
- **Don't** pakai `ink-faint` (#8fb8a0) untuk teks kecil di atas `panel`; kontrasnya hanya 3,02:1.
- **Don't** import Mantine di `src/pages/tv`, `kiosk`, atau `ticket`.
