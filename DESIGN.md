---
name: Kyu
description: Layar publik antrian bergaya rambu petunjuk biru di atas latar biru malam, terbaca dari ujung ruang tunggu; HP pelanggan, petugas, dan admin memakai rambu dan palet yang sama di atas kertas putih.
colors:
  ground: "#061b36"
  panel: "#0b4f9e"
  line: "#ffffff"
  ink: "#ffffff"
  ink-soft: "#cfe0f3"
  ink-faint: "#8fb0d8"
  rule: "rgba(255, 255, 255, 0.28)"
  warn: "#ffc72c"
  panel-pressed: "#094186"
  panel-deep: "#08356c"
  panel-tint: "#d3e2f4"
  panel-wash: "#eaf1fa"
  selection-tint: "#a9c5e9"
  work-ground: "#f3f6fa"
  wash: "#eaeff5"
  paper: "#ffffff"
  hairline: "#dce3ec"
  route-pending: "#c7d1dd"
  border-strong: "#a6b2c1"
  marker-pending: "#7b8aa0"
  ink-dark-dim: "#54647a"
  ink-dark-soft: "#3d4b5e"
  ink-dark: "#132033"
  attention: "#c92a2a"
  attention-tint: "#ffe3e3"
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
  app-page-title:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1.15
  app-title:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: 1.35
  app-section-title:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "18px"
    fontWeight: 800
    lineHeight: 1.3
  app-body:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'tnum' 1"
  app-nav:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "16px"
    fontWeight: 600
  app-label:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "14px"
    fontWeight: 600
  app-plate:
    fontFamily: "Overpass, 'Arial Narrow', sans-serif"
    fontSize: "14px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.04em"
  app-mono:
    fontFamily: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
    fontSize: "14px"
    fontWeight: 400
rounded:
  sign: "2.4vmin"
  sign-face: "1.8vmin"
  button: "1vmin"
  pill: "0.8vmin"
  tag: "0.7vmin"
  plate: "0.6vmin"
  app-plate: "5px"
  app-control: "8px"
  app-card: "12px"
  app-stop: "50%"
spacing:
  sign-inset: "0.7vmin"
  sign-gutter: "1.8vmin"
  column-gutter: "2.4vmin"
  header-gap: "2.2vmin"
  page-x: "3vmin"
  app-rail-width: "248px"
  app-content-max: "1080px"
  app-page: "40px 48px 72px"
  app-page-mobile: "24px 16px 56px"
  app-stop-gap: "32px"
  app-stop-marker-gap: "20px"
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
  app-rail:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-dark}"
    padding: "24px 16px 20px"
    width: "{spacing.app-rail-width}"
  app-nav-link:
    textColor: "{colors.ink-dark-soft}"
    typography: "{typography.app-nav}"
    rounded: "{rounded.app-control}"
    padding: "10px 12px 8px"
  app-nav-link-active:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.app-nav}"
    rounded: "{rounded.app-control}"
    padding: "10px 12px 8px"
  app-work-area:
    backgroundColor: "{colors.work-ground}"
    textColor: "{colors.ink-dark}"
    padding: "{spacing.app-page}"
    width: "{spacing.app-content-max}"
  app-button-primary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.app-control}"
    height: "36px"
    padding: "0 18px"
  app-button-primary-hover:
    backgroundColor: "{colors.panel-pressed}"
    textColor: "{colors.ink}"
  app-button-default:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.app-control}"
    height: "36px"
    padding: "0 18px"
  app-button-default-hover:
    backgroundColor: "{colors.work-ground}"
    textColor: "{colors.ink-dark}"
  app-prefix-plate:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.app-plate}"
    rounded: "{rounded.app-plate}"
    padding: "2px 6px 0"
    height: "24px"
  app-prefix-plate-muted:
    backgroundColor: "{colors.hairline}"
    textColor: "{colors.ink-dark-soft}"
    typography: "{typography.app-plate}"
    rounded: "{rounded.app-plate}"
    padding: "2px 6px 0"
    height: "24px"
  app-badge-active:
    backgroundColor: "{colors.panel-tint}"
    textColor: "{colors.panel-deep}"
    height: "20px"
  app-badge-inactive:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.ink-dark}"
    height: "20px"
  app-stop-pending:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.app-stop}"
    size: "29px"
  app-stop-done:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.app-stop}"
    size: "29px"
  app-stop-current:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.app-stop}"
    size: "29px"
  app-stop-attention:
    backgroundColor: "{colors.attention}"
    textColor: "{colors.paper}"
    rounded: "{rounded.app-stop}"
    size: "29px"
  app-stop-current-panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.app-card}"
    padding: "16px 20px 20px"
  app-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.app-card}"
    padding: "16px"
  app-login-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.app-card}"
    padding: "28px 28px 32px"
    width: "400px"
  ticket-page:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-dark}"
    width: "480px"
    padding: "16px 16px 40px"
  ticket-primary-button:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "12px"
    padding: "17px 16px 14px"
  ticket-primary-button-pressed:
    backgroundColor: "{colors.panel-pressed}"
    textColor: "{colors.ink}"
  ticket-input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-dark}"
    rounded: "10px"
    height: "52px"
  ticket-field-error:
    backgroundColor: "{colors.ink-dark}"
    textColor: "{colors.paper}"
    rounded: "8px"
    padding: "8px 12px 6px"
  ticket-notice:
    backgroundColor: "{colors.panel-wash}"
    textColor: "{colors.ink-dark}"
    rounded: "12px"
    padding: "16px 18px"
---

# Design System: Kyu

## Overview

**Creative North Star: "Rambu Petunjuk Biru"**

Setiap panggilan diperlakukan seperti rambu petunjuk di jalan raya: kode antrian adalah "tujuan", panah dan nama loket adalah "arah". Di layar TV latar ruang adalah biru malam, dan di atasnya berdiri panel-panel biru rambu petunjuk (keluarga rambu informasi biru di jalan Indonesia) dengan bingkai garis putih di bagian dalam dan sudut membulat. Semua huruf putih, Overpass tebal (turunan Highway Gothic), sehingga layar terbaca seperti papan jalan: satu informasi besar, satu arah jelas, baris-baris kecil di bawahnya seperti baris jarak.

Dunia ini sengaja menolak bentuk standar mesin antrian, yaitu grid kartu navy berisi angka dan label kecil. Warnanya kini juga biru, jadi pembedanya ada di bentuk: satu rambu raksasa bergaris dalam, panah rambu, dan pelat prefix, bukan grid kartu. Kepadatannya rendah dan hierarkinya kasar: satu kode raksasa (sekitar sepertiga tinggi layar), lalu nama loket, lalu sisanya. Warna hampir tunggal; hierarki dibangun lewat ukuran, ketebalan, dan tiga tingkat putih, bukan lewat warna tambahan. Kuning rambu peringatan disimpan untuk satu makna saja: "sedang dipanggil". Setiap panggilan baru hadir dua kali sekaligus, sebagai kedipan kuning pada bingkai dan sebagai chime + suara TTS. Keduanya satu antrian: kalau beberapa loket memanggil bersamaan, rambu utama baru berganti saat suara panggilan itu mulai, sehingga tulisan dan suara tidak pernah berbeda. Panggilan yang belum diumumkan belum muncul di daftar "Sebelumnya", dan panggilan ulang untuk tiket yang masih antri atau sedang diucapkan tidak diumumkan dua kali. Tanpa suara, tiap panggilan tetap ditahan 4 detik di rambu utama.

Batasan teknis adalah bagian dari dunia ini, bukan pengecualian: CSS harus jalan di Chrome 49 (Smart TV dan TV box murah), jadi tata letak murni flexbox + `margin`, ukuran memakai satuan viewport, dan font dipasang sebagai file statis per ketebalan.

**Cakupan.** Dunia ini mengatur permukaan publik: layar TV (`web/src/pages/tv/`), halaman QR pelanggan (`web/src/pages/ticket/`: `/ambil` dan `/lacak/:publicId`), dan kiosk layar sentuh (`web/src/pages/kiosk/`: `/kiosk`). Ketiganya memakai CSS Modules sendiri. Kecuali disebut `app.html` atau HP, setiap aturan di dokumen ini berlaku untuk permukaan publik.

**HP pelanggan (`/ambil`, `/lacak`): rambu biru di atas kertas putih.** HP dipakai di ruang terang dan di tangan, jadi latar halamannya `paper` putih, sedangkan rambunya tetap rambu yang sama dengan TV (panel `panel`, garis putih di dalam, huruf putih, kuning untuk dipanggil). Teks di luar rambu memakai `ink-dark` dan `ink-dark-dim`; tombol utama berisi `panel` dengan huruf putih; tautan teks `panel` bergaris bawah. Ukuran dalam px karena layar HP sempit, batas Chrome 49 tetap berlaku.

**Petugas dan admin (`app.html`): palet Kyu dan Overpass saja.** Halaman petugas dan admin memakai Mantine dengan tema kustom (`web/src/app/theme.js`) dalam mode terang. Yang diwarisi dari dunia rambu hanya palet (skala biru `kyu` sepuluh tingkat dengan shade 7 = `panel` sebagai warna utama, abu-abu yang ditarik sedikit ke biru), Overpass, angka tabular, pelat prefix layanan (warnanya dibalik untuk latar terang), dan arti kuning sebagai "sedang dipanggil". Bentuk rambu (panel bergaris dalam, sudut ganda, panah rambu sebagai hiasan), kode raksasa, ukuran `vmin`, dan batasan Chrome 49 tidak berlaku di sini. Admin sudah dibangun (`web/src/pages/admin/`): rail kiri putih bergaris rambut, area kerja terang bertint biru, dan halaman pertama berupa jalur persiapan dengan halte bulat. Halaman petugas (`web/src/pages/operator/`) adalah meja loket: bar atas putih, panel tiket aktif di kiri dan daftar menunggu di kanan, satu tombol besar untuk langkah berikutnya. Petugas dan admin masuk dari satu halaman `/login` dan bekerja di satu bingkai: bar atas berisi tab loket seperti tab browser, dan akun admin mendapat satu tab Admin yang disematkan. Tidak ada menu terpisah untuk pemilik dan petugas.

**Key Characteristics:**
- Panel biru rambu bergaris putih di dalam: di TV di atas latar biru malam, di HP di atas kertas putih.
- Satu kode raksasa per layar, dipasangkan dengan panah SVG dan nama loket.
- Overpass 600/800 saja di layar publik, angka tabular di mana pun; `app.html` menambah 400 untuk teks isi.
- Kuning hanya berarti "sedang dipanggil", di layar publik maupun di `app.html`.
- Semua ukuran mengikuti layar (`vmin`, kode utama `vh`), satu susunan untuk landscape, portrait, dan monitor kecil.
- Panggilan selalu terlihat dan terdengar.
- Admin: rail putih, area kerja terang bertint biru, tombol utama biru rambu, pelat prefix biru di setiap tabel, jalur persiapan berhalte bulat.

## Colors

Palet rambu petunjuk: dua biru untuk ruang dan papan, putih untuk garis dan huruf, satu kuning peringatan. HP pelanggan dan `app.html` memakai biru yang sama di atas kertas putih; `app.html` memakainya sebagai skala tema Mantine, dengan merah hanya untuk masalah.

### Primary
- **Biru Papan Rambu** (`panel`, #0b4f9e): permukaan setiap rambu (panel utama, rambu loket, rambu menunggu, rambu layanan dan nomor di HP), latar tombol suara dan pil status koneksi, tombol utama di HP, serta warna huruf di pelat prefix putih. Putih di atasnya mencapai 8,00:1.

### Tertiary
- **Kuning Rambu Peringatan** (`warn`, #ffc72c): hanya untuk status "sedang dipanggil": bingkai dan cincin dalam rambu yang memanggil, label `DIPANGGIL`, dan kedipan panggilan baru. Teks di atas kuning memakai `ground` (11,05:1). Kuning di atas `panel` 5,12:1.

### Neutral
- **Biru Malam** (`ground`, #061b36): latar layar TV dan ruang di antara rambu; juga warna huruf di atas kuning dan latar muka rambu layanan saat ditekan di HP.
- **Putih Garis** (`line`, #ffffff): bingkai garis di dalam rambu, garis tombol dan pil, dan latar pelat prefix. Nilainya sama dengan `ink`, tetapi perannya berbeda: `line` adalah material rambu, `ink` adalah huruf.
- **Putih Huruf** (`ink`, #ffffff): kode, nama loket, nama usaha, jam, jumlah menunggu.
- **Putih Redup** (`ink-soft`, #cfe0f3): informasi kedua: nama layanan di bawah tujuan, tanggal, judul "Menunggu", satuan "orang", nama loket di daftar sebelumnya, label `DILAYANI`. 5,94:1 di atas `panel`.
- **Putih Samar** (`ink-faint`, #8fb0d8): informasi ketiga di atas `ground`, saat ini hanya kredit "Antrian oleh Kyu" (7,69:1). Di atas `panel` hanya 3,57:1, jadi label kecil di dalam rambu ("Belum ada", "Sebelumnya") memakai `ink-soft`.
- **Garis Pemisah** (`rule`, rgba(255, 255, 255, 0.28)): garis tipis pemisah baris di dalam rambu (daftar menunggu, batas daftar "Sebelumnya").

### Primary `app.html` (petugas dan admin)
Tema Mantine memakai skala `kyu` sepuluh tingkat (#eaf1fa sampai #08356c) dengan `primaryShade: 7`, jadi warna utama Mantine adalah `panel` yang sama dengan layar TV.
- **Biru Papan Rambu** (`panel`): tombol utama, tautan, navigasi aktif di rail, pelat prefix, halte selesai dan garis jalur yang sudah dilalui. Putih di atasnya 8,00:1; `panel` sebagai teks di atas putih juga 8,00:1, di atas `work-ground` 7,38:1.
- **Biru Rambu Ditekan** (`panel-pressed`, shade 8): hover tombol utama di `app.html`, tombol utama ditekan di HP (putih di atasnya 9,94:1).
- **Biru Rambu Pekat** (`panel-deep`, shade 9): huruf badge "Aktif" di atas `panel-tint` (9,19:1).
- **Biru Pucat** (`panel-tint`, shade 1): latar badge "Aktif" dan halo di sekeliling halte yang sedang dituju.
- **Biru Seleksi** (`selection-tint`, shade 2): warna seleksi teks di `app.html` dan HP, dengan huruf `ink-dark` (9,24:1); juga cincin fokus kolom dan tombol di HP.
- **Basuhan Biru** (`panel-wash`, shade 0): latar hover tautan rail dan tombol Keluar, serta latar kotak pesan (`Notice`) di HP.

### Neutral `app.html`
Abu-abu tema ditarik sedikit ke biru supaya garis dan teks redup satu keluarga dengan biru rambu. Nilai yang sama dipakai di HP pelanggan.
- **Biru Malam** (`ground`): hanya latar pratinjau logo di Pengaturan, karena logo paling sering tampil di layar TV. Huruf di atasnya `ink` (17,24:1) dan `ink-soft` (12,82:1).
- **Kertas Bertint** (`work-ground`, gray-0): latar area kerja admin dan halaman masuk.
- **Kertas** (`paper`): latar halaman HP pelanggan, rail dan header HP admin, permukaan tabel, kartu layar, panel halte yang dituju, kartu masuk, dan tombol default.
- **Basuhan** (`wash`, gray-1): latar badge "Nonaktif" dan kotak secret webhook.
- **Garis Rambut** (`hairline`, gray-2): garis 1px kartu putih, garis kanan rail dan bawah header HP admin, latar pelat prefix nonaktif, bingkai rambu layanan yang tutup di HP, latar tombol utama yang sedang memproses di HP.
- **Jalur Belum Dilalui** (`route-pending`, gray-3): garis jalur persiapan sebelum halte selesai. Dekoratif, bukan pembawa status.
- **Garis Tegas** (`border-strong`, gray-4): garis tombol default bawaan Mantine dan jempol scrollbar. Tidak dipakai untuk penanda status karena kontrasnya di atas putih hanya 2,15:1.
- **Cincin Halte** (`marker-pending`, gray-5): cincin halte yang belum dikerjakan, dan garis 2px kolom isian di HP; 3,51:1 di atas putih supaya tetap terlihat.
- **Tinta Redup** (`ink-dark-dim`, gray-6): teks `dimmed` Mantine (deskripsi halaman, keterangan halte belum selesai, label baris tabel di HP). 5,57:1 di atas `work-ground`, 6,03:1 di atas `paper`. Di HP: keterangan, "(opsional)", placeholder, dan nama layanan yang tutup.
- **Tinta Sedang** (`ink-dark-soft`, gray-7): judul kolom tabel dan tautan rail (8,87:1 di atas `paper`), huruf pelat nonaktif (6,86:1 di atas `hairline`).
- **Tinta** (`ink-dark`, gray-9 dan `black` tema): teks isi `app.html` (15,11:1 di atas `work-ground`) dan semua teks di luar rambu di HP (16,38:1 di atas `paper`). Di HP juga latar papan pesan salah isi dan garis kolom yang salah, karena layar publik tidak punya merah.

### Status `app.html`
- **Merah Perlu Dibereskan** (`attention`, red-9): halte bermasalah (isi penanda dengan tanda "!" putih, 5,46:1), kalimat masalah di halte (5,1:1 di atas `work-ground`), pesan validasi, dan huruf Alert error di atas `attention-tint` (4,51:1). Merah, bukan kuning, karena kuning milik "dipanggil".
- **Merah Pucat** (`attention-tint`, red-1): halo di sekeliling halte bermasalah dan latar Alert error.

### Named Rules
**The Kuning Hanya Dipanggil Rule.** `warn` hanya menandai tiket berstatus dipanggil: bingkai, cincin dalam, label `DIPANGGIL`, dan kedipan. Tidak untuk dekorasi, aksen, atau tombol. Satu-satunya pemakaian lain di build layar TV adalah warna seleksi teks.

**The Biru Satu Keluarga Rule.** Di layar TV tidak ada warna permukaan selain `ground` dan `panel`; di HP hanya `paper`, `panel`, dan abu-abu bertint biru. Hierarki dibuat dengan `ink`, `ink-soft`, `ink-faint`, bukan dengan hue baru.

**The Palet Kyu Saja Rule.** `app.html` hanya memakai skala `kyu` dan abu-abu bertint biru dari tema. Satu-satunya hue lain adalah merah `attention` untuk masalah dan error; kuning tidak dipakai sama sekali sampai ada status "dipanggil" di daftar tiket.

**The Samar Hanya Besar Rule.** `ink-faint` di atas `panel` hanya dipakai untuk teks besar (minimal sekitar 24px di layar sebenarnya); untuk label kecil di dalam rambu pakai `ink-soft`.

## Typography

**Display Font:** Overpass (dengan Arial Narrow, sans-serif)
**Body Font:** Overpass (dengan Arial Narrow, sans-serif)
**Label/Mono Font (`app.html`):** ui-monospace (dengan SFMono-Regular, Menlo, Consolas, monospace), hanya untuk alamat layar, URL dan key event webhook, serta secret.

**Character:** Satu keluarga, dua ketebalan. Overpass adalah turunan Highway Gothic, huruf rambu jalan Amerika, jadi kode dan nama loket langsung terbaca sebagai papan jalan. 800 untuk semua yang harus dibaca dari jauh, 600 untuk sisanya.

Font dipasang lokal dari `web/src/fonts/` sebagai file woff2 statis subset latin (TV memakai 600 dan 800, admin dan petugas menambah 400 untuk teks isi; OFL 1.1, sumber dicatat di `SUMBER.md`), karena Chrome 49 belum mendukung variable font. Seluruh halaman TV memakai `font-variant-numeric: tabular-nums` plus `font-feature-settings: 'tnum' 1` sebagai cadangan untuk browser lama; di admin, `tabular-nums` dipasang di seluruh area kerja.

**Character `app.html`:** keluarga yang sama dengan tiga ketebalan. Tema Mantine memetakan `regular` ke 400, `medium` ke 600, dan `bold` ke 800, jadi 500 dan 700 bawaan Mantine jatuh ke ketebalan yang benar-benar terpasang. Semua judul (`headings`) 800. Ukuran memakai px dan skala Mantine, bukan `vmin`.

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

### Hierarchy `app.html`
- **App Page Title** (800, 30px, 1.15): judul halaman admin ("Persiapan", "Layanan"); 26px di bawah 48em. Judul kartu masuk memakai 26px.
- **App Title** (800, 20px, 1.35): judul halte, judul drawer dan modal, nama usaha di rail (line-height 1.2). Nama usaha di halaman masuk 22px.
- **App Section Title** (800, 18px, 1.3): judul bagian di dalam halaman.
- **App Body** (400, 16px, 1.55): teks isi, ringkasan halte, deskripsi halaman (`ink-dark-dim`, lebar maksimal 620px), isi tabel.
- **App Nav** (600, 16px): tautan rail; nama layanan di sel tabel dan chip layanan juga 600.
- **App Label** (600, 14px): judul kolom tabel (`ink-dark-soft`), tombol Keluar. Badge memakai 600 pada 11px tanpa huruf kapital (`tt: none`), karena huruf kapital bawaan Mantine terasa seperti label sistem.
- **App Plate** (800, 14px, 1, 0.04em): pelat prefix di tabel dan chip; isian huruf depan di form memakai 800 dengan 0.06em.
- **App Mono** (400, 14px): alamat layar dan URL; 12–13px untuk key event dan secret webhook.

### Named Rules
**The Dua Ketebalan Rule.** Di layar publik hanya 600 dan 800. Tidak ada 400, tidak ada 700, tidak ada variable font.

**The Tiga Ketebalan App Rule.** `app.html` memakai 400 untuk teks isi, 600 untuk navigasi, label, judul kolom, dan badge, 800 untuk judul, nama usaha, dan pelat. Tidak ada 500 atau 700 yang dirender; tema memetakannya ke 600 dan 800.

**The Angka Tabular Rule.** Semua angka tabular, supaya kode dan jumlah tidak bergeser lebar saat berganti.

**The Teks Mengisi Rambu Rule.** Kode utama dan nama tujuan tidak berukuran tetap: keduanya dibesarkan sampai memenuhi lebar rambu, dengan batas atas (dan untuk tujuan, batas bawah). Ukuran di token adalah batas atas, bukan nilai pasti.

## Layout

Tata letak sepenuhnya flexbox + `margin`, tanpa CSS Grid, `gap`, `clamp()`, `min()`/`max()`, atau `aspect-ratio`, karena batas bawahnya Chrome 49. Semua ukuran memakai `vmin` supaya proporsinya sama di landscape dan portrait; hanya kode utama memakai `vh` karena aturan proyek mengikatnya ke 30–40% tinggi layar. `calc()` dipakai untuk lebar dua kolom (`calc(50% - 0.9vmin)`).

- **Halaman:** satu kolom setinggi 100vh tanpa scroll, padding 2.4vmin atas, 3vmin samping (`page-x`), 1.8vmin bawah. Strip atas (logo + nama usaha di kiri, jam + tanggal di kanan) berjarak 2.2vmin (`header-gap`) dari isi. Kaki halaman memuat tombol suara di kiri dan kredit di kanan.
- **Landscape:** rambu utama di kiri mengambil 62 bagian lebar, kolom samping 38 bagian, dipisah 2.4vmin (`column-gutter`). Kolom samping berisi rambu loket di atas, rambu menunggu mengisi sisa tinggi.
- **Portrait** (`@media (orientation: portrait)`): rambu utama di atas mengisi sisa tinggi; rambu loket dua kolom di bawahnya; rambu menunggu paling bawah.
- **Jumlah loket yang sedang sibuk menentukan susunan, bukan ukuran layar:** loket tanpa tiket tidak ditampilkan, jadi kolom samping hanya berisi yang sedang terjadi. Satu loket terdaftar: rambu loket disembunyikan karena hanya mengulang rambu utama; dua loket sibuk, ditumpuk satu kolom; tiga atau lebih, dua kolom kompak dengan jarak 1.8vmin antar kolom dan 1.4vmin antar baris. Rambu menunggu setinggi isinya. Kalau kolom samping kosong, rambu utama memakai seluruh lebar.
- **Rambu selesai:** paling bawah di kolom samping, mengisi sisa tinggi. Nomor yang selesai hari ini (terbaru di depan) dalam tiga kolom `ink-soft` 800 3.6vmin, tanpa garis; nomor yang tidak muat disembunyikan dari yang paling lama, jadi jumlahnya mengikuti ruang yang tersisa. Kalau kurang dari dua baris yang muat, kolom samping dipadatkan dulu (rambu loket menjadi papan). Berdiri: dua baris tetap, empat kolom.
- **Jarak antar rambu:** 1.8vmin (`sign-gutter`). Jarak dari tepi panel ke garis putih: 0.7vmin (`sign-inset`).
- **Teks panjang:** nama usaha dan nama layanan dipotong satu baris dengan elipsis; nama loket di rambu loket dipotong di dua baris; daftar "Sebelumnya" membungkus ke baris berikutnya.

### Named Rules
**The Tanpa Grid Rule.** Flexbox, `margin`, `calc()`, dan satuan `vh`/`vw`/`vmin` biasa. Tidak ada fitur layout yang tidak dikenal Chrome 49.

**The Satu Layar Rule.** Halaman publik tidak pernah scroll; isi yang berlebih dipotong di dalam rambunya, bukan mendorong layar.

### Layout `app.html`
`app.html` tidak terikat Chrome 49: `gap`, Grid bawaan komponen Mantine, dan `AppShell` boleh dipakai. Ukuran memakai px dan skala spasi Mantine; halaman boleh scroll.

- **Bingkai bersama:** bar atas lengket 60px untuk petugas dan admin (`web/src/app/AppFrame.jsx`). Di bawahnya halaman loket, atau untuk tab Admin: sub-menu kiri 232px yang lengket di bawah bar atas, padding 20px 12px, enam tautan dengan jarak 4px.
- **Area kerja:** latar `work-ground`, isi selebar maksimal 1080px (`app-content-max`), rata kiri, padding 40px 48px 72px (`app-page`). Kepala halaman: judul dan deskripsi di kiri, aksi utama di kanan, membungkus bila sempit.
- **Jalur persiapan:** daftar halte selebar maksimal 760px, jarak antar halte 32px (`app-stop-gap`), penanda bulat 29px dengan jarak 20px (`app-stop-marker-gap`) ke isi halte.
- **Form:** di drawer kanan (ukuran `md`), atau satu kolom selebar maksimal 720px dengan jarak 20px untuk Pengaturan.
- **HP (di bawah 48em):** bar atas membungkus menjadi dua baris (nama usaha dan Keluar, lalu tab selebar layar yang bisa digeser); sub-menu admin menjadi baris tautan yang bisa digeser di bawahnya; padding isi 24px 16px 56px (`app-page-mobile`); judul halaman 26px.

**The Tabel Bertumpuk Rule.** Di bawah 48em tabel admin tidak di-scroll ke samping: kepala tabel disembunyikan, setiap baris jadi blok dengan sel pertama (nama) di atas, sel lain di bawahnya berlabel dari `data-label` ("Jam ambil: …") dalam 14px, dan tombol aksi di kanan dengan tinggi minimal 44px.

## Elevation & Depth

Hampir datar. Kedalaman datang dari kontras dua biru (papan terang di atas latar gelap), bukan dari lapisan bayangan. Setiap rambu membawa satu bayangan jatuh yang lembut agar papan terasa berdiri sedikit di depan latar; selain itu tidak ada tingkat elevasi lain.

### Shadow Vocabulary
- **Bayangan papan** (`box-shadow: 0 1.2vmin 3vmin rgba(0, 0, 0, 0.35)`): di bawah setiap rambu. Satu nilai untuk semua ukuran rambu.
- **Cincin panggilan** (`box-shadow: inset 0 0 0 0.9vmin #ffc72c`): di dalam bingkai rambu utama saat sedang memanggil, menebalkan garis kuning. Ini penanda status, bukan elevasi.

### Named Rules
**The Satu Bayangan Rule.** Rambu punya satu bayangan jatuh yang sama; elemen di dalam rambu (label, pelat, tombol) datar.

### Elevation `app.html`
Datar, dengan pelapisan nada: area kerja `work-ground`, di atasnya permukaan `paper` bergaris 1px `hairline` (tabel, kartu layar, panel halte yang dituju). Rail putih dipisahkan dari area kerja `work-ground` dengan nada dan garis `hairline` 1px, bukan bayangan. Kartu masuk adalah satu-satunya kartu admin dengan bayangan lembut (`0 4px 16px` biru malam 8%), karena ia berdiri sendiri di tengah layar. Satu-satunya `box-shadow` yang ditulis admin adalah halo status pada penanda halte; drawer dan modal memakai bayangan bawaan Mantine.
- **Halo halte dituju** (`box-shadow: 0 0 0 5px` `panel-tint`): cincin pucat di sekeliling penanda halte yang sedang dituju. Penanda status, bukan elevasi.
- **Halo halte bermasalah** (`box-shadow: 0 0 0 5px` `attention-tint`): sama, untuk halte yang perlu dibereskan.

**The Angkat Dengan Kertas Rule.** Di `app.html` sesuatu "diangkat" dengan menjadi permukaan `paper` bergaris `hairline` di atas `work-ground`, bukan dengan bayangan. Halte yang sedang dituju adalah contohnya.

## Shapes

Bentuk rambu jalan: persegi panjang bersudut membulat dengan garis putih di bagian dalam. Panel luar membulat 2.4vmin (`sign`), garis dalamnya 1.8vmin (`sign-face`), sehingga dua lengkungan sejajar seperti papan rambu sungguhan. Ketebalan garis bertingkat sesuai peran: bingkai rambu 0.5vmin, garis tombol dan pil 0.4vmin, pemisah "Sebelumnya" 0.3vmin, garis label `DILAYANI` 0.25vmin, pemisah baris menunggu 0.2vmin. Elemen kecil di dalam rambu memakai sudut yang makin kecil: tombol 1vmin, pil 0.8vmin, label status 0.7vmin, pelat prefix 0.6vmin.

Panah digambar sebagai satu path SVG (viewBox 120×80, ekor persegi dan kepala segitiga, `fill: currentColor`), dipakai besar (13×8.6vmin) di rambu utama dan kecil (3×2vmin) di daftar sebelumnya.

### Named Rules
**The Garis Dalam Rule.** Di layar publik setiap permukaan informasi adalah rambu: panel `panel`, jarak 0.7vmin, lalu garis `line` 0.5vmin dengan sudut lebih kecil dari panel. Tidak ada kartu tanpa garis dalam.

**The Panah Rambu Rule.** Arah selalu digambar dengan path SVG panah rambu, tidak pernah dengan karakter "→" atau ikon font.

**The Baseline Optis Rule.** Overpass duduk tinggi di dalam kotaknya, jadi pil, label, pelat, dan tombol memakai padding atas lebih besar dari bawah (misalnya 0.6vmin / 0.3vmin) agar huruf terlihat tepat di tengah. Di `app.html` aturan yang sama dipakai dalam px: tautan rail 10px / 8px, pelat prefix 2px / 0, tombol Keluar 6px / 4px.

### Shapes `app.html`
Sudut lembut tunggal, tanpa garis dalam. Kontrol dan tabel memakai `defaultRadius: md` Mantine (8px, `app-control`); kartu putih yang berdiri sendiri (panel halte yang dituju, kartu layar, kartu masuk) 12px (`app-card`); pelat prefix 5px (`app-plate`); badge berbentuk pil bawaan Mantine. Penanda halte bulat penuh dengan garis 3px, dan garis jalur 3px dengan ujung membulat 2px. Ikon di penanda (centang, "!") adalah path SVG bergaris 2.4 dengan ujung bulat, `currentColor`.

**The Tanpa Bentuk Rambu Rule.** `app.html` tidak meniru rambu: tanpa panel bergaris dalam, tanpa sudut ganda, tanpa panah rambu sebagai hiasan, tanpa kode raksasa. Satu-satunya bentuk yang dipinjam dari layar TV adalah pelat prefix. Navigasi aktif adalah isian `panel` datar.

## Components

### Rambu (Sign)
Komponen dasar semua permukaan.
- **Shape:** panel `panel` membulat 2.4vmin, padding 0.7vmin, di dalamnya muka rambu dengan garis putih 0.5vmin membulat 1.8vmin.
- **Padding muka:** standar 2.2vmin 3vmin; rambu utama 3vmin 4vmin 2.4vmin; rambu loket 1.6vmin 2.4vmin; rambu loket kompak 1.1vmin 1.8vmin.
- **Memanggil:** garis berubah menjadi `warn`. Di rambu utama ditambah cincin dalam kuning 0.9vmin.

### Rambu Utama (signature)
Kode terakhir dipanggil (Display) di bagian atas, lalu baris panah + nama loket (Headline), nama layanan (`ink-soft`), dan di dasar rambu daftar "Sebelumnya" (maksimal tiga panggilan: kode tebal, panah kecil, nama loket `ink-soft`) di atas garis pemisah `rule`. Saat kosong: "Belum ada panggilan" dan ajakan mengambil nomor.
- **Kedipan panggilan baru:** garis dan cincin bergantian kuning ↔ putih/biru setiap 0.5 detik dengan `steps(1, end)`, 8 kali (4 detik). Dua nama keyframe identik dipakai bergantian supaya kedipan mulai ulang di setiap panggilan. Status "memanggil" bertahan 10 detik setelah event. Dimatikan saat `prefers-reduced-motion: reduce`. Tidak ada animasi geser atau fade.
- **Suara:** chime dua nada sinus (659,25 Hz lalu 523,25 Hz, jeda 0,45 detik) diikuti kalimat panggilan. Kalimat diambil sebagai file WAV dari server (`/api/v1/tts/announcement`: sambungan klip rekaman penyiar, atau Piper bila klip kurang), diunduh bersamaan dengan chime; kalau gagal, suara browser bahasa Indonesia dengan kecepatan 0,9. Kode "A-012" diucapkan "A 12". Panggilan diantrikan, tidak saling memotong.

### Rambu Loket
Nama loket (Body Large, maksimal dua baris) di atas, lalu kode aktif (Title Code) dan label status; jika tidak ada tiket, "Belum ada" dalam `ink-soft`.

### Papan Loket
Kolom samping TV memadat sendiri sampai muat, diukur sebelum layar digambar, supaya rambu menunggu tidak pernah terpotong. Bentuknya tidak berganti hanya karena loket mulai sibuk: mulai 5 loket papan langsung dipakai.
- **Tingkat 0** (sampai 4 loket): rambu per loket seperti di atas; 3–4 loket dua kolom.
- **Tingkat 1, papan loket:** satu rambu berjudul "Loket" (gaya judul rambu menunggu) berisi satu baris per loket, dipisah garis `rule` seperti baris jarak: nama loket 3.2vmin (elipsis), kode 800 4.2vmin, label status selebar 13vmin supaya kode rata di semua baris. Loket kosong: "Belum ada" `ink-faint`.
- **Tingkat 2:** baris papan dan daftar menunggu dirapatkan (nama 2.7–2.8vmin, kode 3.4vmin).
- **Tingkat 3:** papan dua kolom dan kolom samping dilebarkan. Label status disembunyikan; kode yang dipanggil diberi latar `warn` berhuruf `ground`, jadi kuning tetap berarti dipanggil.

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

### Halaman QR di HP (`/ambil`, `/lacak/:publicId`)
Satu kolom selebar maksimal 480px di atas `paper`, padding 16px 16px 40px, semua ukuran px.
- **Identitas:** logo usaha (tinggi 32px) dan nama usaha `ink-dark` 800 17px di atas; pil "Menyambung ulang" (`panel`, huruf putih) di kanan saat Socket.IO terputus.
- **Rambu layanan:** setiap layanan adalah rambu `panel` yang bisa ditekan: pelat prefix putih, nama layanan 800 20px, jumlah menunggu `ink-soft`, panah rambu di kanan. Ditekan: muka rambu menjadi `ground`. Layanan tutup: rambu datar `paper` bergaris `hairline`, huruf `ink-dark-dim`, tanpa panah, berisi jam buka.
- **Rambu nomor:** sama dengan rambu utama TV dalam px: kode 96px (di-fit ke lebar), nama layanan, garis `rule`, lalu status: jumlah orang di depan (56px), `DIPANGGIL` kuning dengan panah dan nama loket 40px, `DILAYANI`, atau kalimat penutup dengan garis dalam `rule`. Rambu yang sama dipakai di `/ambil` untuk tiket aktif HP ini.
- **Form:** label 800 17px `ink-dark` dengan "(opsional)" `ink-dark-dim`; kolom putih 52px bergaris 2px `marker-pending`, sudut 10px. Fokus: garis `panel` dan cincin 3px `selection-tint`. Salah isi: garis dan cincin `ink-dark`, lalu papan `ink-dark` berhuruf putih di bawah kolom berisi masalah dan cara membetulkannya. Tidak memakai bubble validasi bawaan browser.
- **Tombol utama:** isian `panel`, huruf putih 800 20px, sudut 12px, selebar kolom. Ditekan: `panel-pressed`. Sedang memproses: `hairline` dengan huruf `ink-dark-dim`.
- **Tautan teks:** `panel` 800 bergaris bawah, area tekan setinggi 44px.
- **Papan pesan:** `panel-wash` bergaris 2px `hairline`, sudut 12px, judul 800 18px; tombol di dalamnya isian `panel`.
- **Kedipan panggilan:** sama dengan TV (kuning ↔ putih/biru bertahap, 8 kali), ditambah getar HP; mati saat reduced motion.

### Kiosk Layar Sentuh (`/kiosk`)
Papan jurusan yang bisa disentuh, di atas `ground` seperti TV karena berdiri di ruang yang sama. Ukuran `vmin`, batas Chrome 49 berlaku. Kuning tidak dipakai: kiosk tidak pernah menampilkan panggilan.
- **Strip atas:** logo (6.5vmin) dan nama usaha 800 4.6vmin, jam 800 di kanan, pil "Koneksi terputus" seperti TV.
- **Papan layanan:** judul "Sentuh layanan yang Anda tuju" 800 5.4vmin, lalu satu rambu tombol per layanan: pelat prefix putih 5vmin, nama 800 5.6vmin (dua baris), jumlah menunggu 3vmin `ink-soft`, panah rambu 8vmin, tinggi minimal 17vmin. Dua kolom di landscape bila layanan lebih dari tiga, satu kolom di portrait. Ditekan: muka rambu terbalik menjadi putih berhuruf `panel`. Layanan tutup: rambu datar tanpa isian, garis `rule`, huruf `ink-faint`, berisi jam buka.
- **Satu sentuhan:** layanan tanpa field tambahan langsung mengeluarkan nomor. Nama dan WhatsApp tidak ditanyakan di kiosk.
- **Isian tambahan:** tombol "Kembali" bergaris putih dengan panah rambu terbalik, rambu kecil layanan terpilih, judul "Lengkapi data berikut". Kolom putih 11vmin berhuruf `ground` 800 4.4vmin; pilihan `select` menjadi ubin rambu yang bisa disentuh (terpilih: putih berhuruf `panel` dengan centang SVG). Salah isi: papan putih kecil berhuruf `ground` 800 di bawah kolom. Isian kembali ke awal setelah 60 detik tanpa sentuhan.
- **Tombol utama:** pelat putih berhuruf `panel` 800 4.6vmin, sudut 1.6vmin, tinggi minimal 11vmin. Ditekan: `panel-wash`.
- **Hasil (signature):** rambu nomor raksasa ("Nomor antrian Anda" `ink-soft`, kode di-fit sampai 30% tinggi layar, nama layanan, garis `rule`, jumlah orang di depan) di samping pelat putih berisi QR `ground` ke `/lacak/:publicId` dan ajakan "Pantau dari HP". Di portrait QR pindah ke bawah rambu. Layar kembali ke awal sendiri setelah 30 detik, dengan hitung mundur di samping tombol "Selesai".
- **Papan pesan:** putih berhuruf `ground`, judul 800 3.4vmin, tombol "Tutup" bergaris `ground`; hilang sendiri setelah 20 detik.
- **Fokus:** garis putih 0.6vmin berjarak 0.6vmin, hanya saat kiosk dipakai dengan keyboard; kolom isian aktif diberi cincin dalam `panel`.

### Bar Atas dan Tab (Navigation `app.html`)
Satu navigasi untuk semua peran, meniru tab browser: pindah loket sekali klik, tanpa membuka menu.
- **Bar:** latar `paper`, garis bawah 1px `hairline`, tinggi minimal 60px, padding 8px 20px. Kiri: nama usaha 800 16px `ink-dark` (elipsis). Kanan: nama pengguna 14px `ink-dark-dim` dan tombol default "Keluar" ukuran `xs`.
- **Tab:** tinggi 40px, sudut 8px, huruf 700 `ink-dark-soft`. Hover: latar `panel-wash`. Aktif: isian `panel` datar dengan huruf putih, sama dengan tautan aktif sub-menu admin. Tab loket berisi titik `warn` 10px bila loket itu punya nomor yang sedang dipanggil, nama loket (maksimal 180px, elipsis), pil jumlah menunggu (`panel-wash`/`panel-deep`; putih/`panel` di tab aktif, "–" selama dimuat supaya lebarnya tetap), lalu tombol tutup × 28px.
- **Tab Admin:** hanya untuk akun admin, disematkan paling kiri tanpa tombol tutup, dipisah garis `hairline` 24px dari tab loket.
- **Tambah tab:** tombol bergaris putus-putus `border-strong` "+ Loket" ("+ Buka loket" saat belum ada tab) yang membuka daftar loket yang belum terbuka. Hilang bila semua loket sudah terbuka.
- **Perilaku:** tab adalah alamat `/petugas/:id`, jadi refresh dan bookmark membuka loket yang sama. Daftar tab diingat di perangkat. Loket yang terbuka tetap hidup di belakang, jadi pindah tab instan, dan pintasan keyboard hanya berlaku di tab yang terlihat. Menutup tab aktif pindah ke tab di sebelahnya.
- **Fokus:** outline `panel` 2px dengan jarak 2px untuk tab, tombol tutup, dan tombol tambah.
- **HP:** tab di baris kedua selebar layar, digeser menyamping; tab aktif selalu digeser ke tempat yang terlihat.

### Sub-menu Admin
Tautan bagian admin (Persiapan, Layanan, Loket, Petugas, Pengaturan, Webhook) di kolom kiri 232px berlatar `paper` dan bergaris kanan `hairline`. Tautan: App Nav `ink-dark-soft`, padding 10px 12px 8px, sudut 8px; hover `panel-wash`; aktif isian `panel` dengan huruf putih. Di HP menjadi satu baris yang bisa digeser.

### Buttons `app.html`
- **Shape:** sudut 8px (`app-control`), tinggi 36px, padding samping 18px (ukuran `sm` Mantine); tombol masuk ukuran `md` (42px) selebar kartu.
- **Primary:** isian `panel`, huruf putih; hover `panel-pressed`. Dipakai untuk satu aksi utama per tempat: tombol halte pertama yang belum selesai, "Tambah …" di kepala halaman, Simpan di drawer, Masuk.
- **Default:** latar `paper`, garis `border-strong` bawaan Mantine, huruf `ink-dark`; hover `work-ground`. Untuk "Ubah" di baris tabel, Batal, dan tombol halte lain.
- **Focus:** cincin fokus bawaan Mantine (outline 2px warna utama, jarak 2px).

### Pelat Prefix `app.html`
Pelat dari layar TV, dibalik untuk latar terang: isian `panel`, huruf putih App Plate, tinggi 24px, lebar minimal 30px, padding 2px 6px 0, sudut 5px. Layanan nonaktif: latar `hairline`, huruf `ink-dark-soft`. Muncul di setiap sel layanan tabel dan di chip layanan halte (chip `paper` bergaris `hairline`, sudut 8px, padding 4px 12px 4px 4px, nama 600).

### Badge Status
Pil bawaan Mantine, 600 tanpa huruf kapital. "Aktif": varian `light` warna utama (`panel-tint` / `panel-deep`). "Nonaktif": `light` abu-abu (`wash` / `ink-dark`). Peran pengguna memakai varian `outline` (Admin biru, Petugas abu-abu).

### Tabel
Tabel Mantine di dalam `Paper` putih bergaris dan bersudut 8px; spasi vertikal `sm`, horizontal `md`, sorot baris saat hover. Judul kolom App Label `ink-dark-soft`, tanpa pemotongan baris. Kolom angka dan jam tidak membungkus. Aksi baris adalah tombol default "Ubah" rata kanan. Di HP berlaku The Tabel Bertumpuk Rule.

### Drawer Form
Semua tambah/ubah data memakai drawer kanan ukuran `md` dengan judul App Title. Tombol di kanan bawah: Batal (default), lalu aksi utama (primary, dengan status loading). Error API tampil di Alert merah `light` di atas tombol dan hilang begitu isian diubah.

### Jalur Persiapan (signature `app.html`)
Halaman pertama admin: daftar berurutan halte Usaha, Layanan, Loket, Petugas, lalu Layar TV dan QR, dihubungkan garis vertikal 3px. Ringkasan hari ini ditulis sebagai satu kalimat di bawah judul.
- **Garis jalur:** `route-pending`, berubah `panel` di bawah halte yang selesai.
- **Halte belum:** penanda 29px putih dengan cincin 3px `marker-pending`, kosong.
- **Halte selesai:** penanda terisi `panel` dengan centang SVG putih 16px.
- **Halte dituju** (halte pertama yang belum selesai, atau halte terakhir saat semua siap): cincin `panel` 3px di atas putih dengan halo 5px `panel-tint`; isinya diangkat menjadi panel `paper` bergaris `hairline`, sudut 12px, padding 16px 20px 20px. Hanya halte ini yang memakai tombol primary.
- **Halte bermasalah:** penanda terisi `attention` dengan tanda "!" SVG putih dan halo 5px `attention-tint`; kalimat masalahnya ditulis dalam `attention`.
- **Isi halte:** judul App Title, ringkasan App Body (`ink-dark-dim` bila belum ada data), tombol berjarak 14px. Halte terakhir memuat kartu layar (`paper`, garis `hairline`, sudut 12px, padding 16px, lebar dasar 240px) berisi alamat monospace dan tombol "Buka layar TV" atau QR 104px.
- **Aksesibilitas:** status halte dibacakan lewat teks tersembunyi ("selesai", "perlu dibereskan", "belum"), halte dituju memakai `aria-current="step"`.

### Meja Loket (signature petugas)
Halaman `/petugas` dipakai sepanjang hari di satu loket, jadi yang dikejar adalah langkah berikutnya yang selalu jelas, bukan banyak informasi.
- **Tab loket:** setiap loket yang dilayani terbuka sebagai tab di bar atas bersama (lihat Bar Atas dan Tab). Petugas yang melayani dua loket berpindah dengan sekali klik.
- **Pilih loket:** saat perangkat belum menyimpan loket, halaman menanyakan "Anda melayani di loket mana?" dengan daftar kartu `paper` bergaris `hairline`, sudut 12px, berisi nama loket 800 dan pelat prefix layanannya. Loket yang dipilih terbuka sebagai tab pertama.
- **Panel tiket:** kartu `paper` bergaris `hairline`, sudut 12px. Kosong: jumlah menunggu 800 besar. Dipanggil: tag `warn` "Dipanggil" (satu-satunya kuning di halaman). Dilayani: tag `panel-tint`/`panel-deep` "Sedang dilayani". Kode tiket 800 64px (52px di HP) dengan pelat prefix besar (34px, huruf 20px), nama layanan, lalu detail pelanggan (nama, WhatsApp sebagai tautan, isian form layanan) dalam dua kolom label `ink-dark-dim`.
- **Tombol langkah:** satu tombol primary `xl` selebar panel untuk langkah berikutnya ("Panggil berikutnya", "Mulai layani", "Selesai, panggil berikutnya"). Aksi lain (Panggil ulang maksimal 3 kali, Lewati dengan konfirmasi, Selesai saja, Transfer) tombol default di bawahnya. Setiap aksi punya pintasan satu huruf yang ditulis sebagai `kbd` di dalam tombol (disembunyikan di HP) dan tidak aktif saat petugas mengetik.
- **Daftar menunggu:** kartu `paper` berjudul "Menunggu" dengan pil jumlah `panel-wash`. Baris: kode 800, nama pelanggan atau asal tiket ("Lewat QR", "Lewat kiosk", "Dari petugas"), nama layanan, menit menunggu tabular di kanan. Baris pertama berlatar `panel-wash` dengan tag `panel` "Berikutnya". Di kepala daftar ada tombol default "Ambil nomor" yang membuka drawer untuk pelanggan tanpa HP; nomornya langsung masuk daftar ini. Baris selain yang pertama punya tombol `light` kecil "Panggil" di ujung kanan untuk mendahulukan nomor itu; nonaktif (dengan keterangan saat disorot) selama loket masih ada tiket.
- **Reset antrean:** tombol `subtle` abu-abu kecil "Reset antrean" di kepala daftar menunggu, sebelum "Ambil nomor"; sengaja tidak menonjol karena jarang dipakai (ganti shift). Membuka modal Mantine terpusat yang sama dengan admin (Layanan → "Reset antrean" di tiap baris): penjelasan singkat, layanan dengan pelat prefix, "Nomor berikutnya SP-001" dan jumlah yang menunggu yang akan ditutup, kotak centang kalau loket melayani lebih dari satu layanan, tombol merah "Reset antrean". Kesalahan (masih ada nomor di loket) tampil sebagai Alert merah di dalam modal.
- **Daftar dilewati:** kartu kedua di bawah daftar menunggu, hanya muncul kalau ada nomor yang dilewati hari ini. Pil jumlah abu-abu (bukan biru, karena bukan antrian aktif), keterangan "Pelanggan kembali? Panggil lagi nomornya.", baris terbaru di atas dengan jam dilewati dan tombol "Panggil lagi".
- **HP:** di bawah 64em panel dan daftar ditumpuk satu kolom; panel tiket tetap di atas.

### Halaman Masuk
Latar `work-ground` penuh layar; logo usaha (tinggi 40px) dan nama usaha `ink-dark` 800 22px di atas kartu `paper` selebar 400px bergaris `hairline` dengan bayangan lembut, sudut 12px, padding 28px 28px 32px. Judul "Masuk" 800 26px, satu kalimat tujuan dalam `ink-dark-dim` (satu halaman `/login` untuk petugas dan admin; sesudah masuk semua dibawa ke `/petugas`), lalu username, password, Alert error, dan tombol Masuk primary selebar kartu.

## Do's and Don'ts

### Do:
- **Do** bungkus setiap blok informasi publik sebagai rambu: panel `panel` (#0b4f9e) sudut 2.4vmin, jarak 0.7vmin, garis putih 0.5vmin sudut 1.8vmin.
- **Do** simpan `warn` (#ffc72c) untuk status dipanggil saja, dengan huruf `ground` (#061b36) di atasnya.
- **Do** pakai Overpass 600/800 dari file woff2 statis lokal dan angka tabular di semua angka di layar publik.
- **Do** buat kode antrian sebesar mungkin: 30–40% tinggi layar, di-fit ke lebar rambu.
- **Do** gambar panah sebagai path SVG panah rambu dengan `fill: currentColor`.
- **Do** ukur dengan `vmin` (dan `vh` untuk kode utama), susun dengan flexbox + `margin`, dan uji landscape, portrait, serta monitor kecil (1024×600).
- **Do** tampilkan setiap panggilan dua kali sekaligus: kedipan kuning bertahap dan chime + TTS.
- **Do** tampilkan nama dan logo usaha pelanggan sebagai identitas; Kyu hanya kredit kecil.
- **Do** ambil semua warna dan huruf `app.html` dari tema `web/src/app/theme.js` (skala `kyu` dengan shade 7 = `panel`, abu-abu bertint biru, Overpass 400/600/800), lewat token Mantine (`kyu`, `gray`, `red.9`, `dimmed`), bukan hex baru.
- **Do** tampilkan pelat prefix (`panel`, huruf putih 800 14px, sudut 5px) di setiap tempat admin menyebut layanan; pelat `hairline` untuk layanan nonaktif.
- **Do** batasi tombol primary `panel` pada satu aksi utama per tempat; aksi lain memakai varian default.
- **Do** tandai masalah di `app.html` dengan `attention` (#c92a2a) plus ikon SVG atau teks, bukan dengan kuning.
- **Do** tumpuk tabel admin di bawah 48em dengan `data-label`, dan beri tombol aksi tinggi minimal 44px.

### Don't:
- **Don't** kembali ke bentuk mesin antrian standar: grid kartu navy berisi angka dan label kecil.
- **Don't** pakai CSS Grid, `gap`, `clamp()`, `min()`/`max()`, `aspect-ratio`, `:is()`/`:where()`/`:has()`, satuan `dvh`/`svh`/`lvh`, atau container query di TV, kiosk, dan halaman QR.
- **Don't** pakai animasi geser atau fade untuk panggilan; kedipan bertahap (`steps`) adalah satu-satunya gerak, dan mati saat reduced motion.
- **Don't** pakai karakter "→" atau ikon font untuk arah.
- **Don't** tambahkan warna permukaan atau aksen baru di layar publik di luar dua biru, putih, dan kuning (di HP ditambah kertas putih dan abu-abu bertint biru).
- **Don't** pakai `warn` untuk dekorasi, tombol, atau peringatan non-panggilan (status koneksi memakai rambu mini biru).
- **Don't** pakai `ink-faint` (#8fb0d8) untuk teks kecil di atas `panel`; kontrasnya hanya 3,57:1.
- **Don't** import Mantine di `src/pages/tv`, `kiosk`, atau `ticket`.
- **Don't** tiru bentuk rambu di `app.html`: tanpa bingkai garis dalam di navigasi aktif atau kartu, tanpa panah rambu sebagai hiasan, tanpa kode raksasa. Navigasi aktif cukup isian `panel` datar.
- **Don't** bawa aturan Chrome 49 dan ukuran `vmin` ke `app.html`; di sana `gap`, komponen Mantine, dan px dipakai biasa.
- **Don't** pakai `warn` (kuning) di `app.html` untuk peringatan, error, atau halte bermasalah.
- **Don't** render Overpass 500 atau 700 di `app.html`; hanya 400, 600, dan 800 yang dipasang.
