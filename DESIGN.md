---
name: Kyu
description: Layar publik antrian bergaya rambu petunjuk jurusan, terbaca dari ujung ruang tunggu; petugas dan admin memakai palet dan hurufnya tanpa bentuk rambu.
colors:
  ground: "#062a1b"
  panel: "#0a6a42"
  line: "#ffffff"
  ink: "#ffffff"
  ink-soft: "#cfe6d8"
  ink-faint: "#8fb8a0"
  rule: "rgba(255, 255, 255, 0.28)"
  warn: "#ffc72c"
  panel-pressed: "#085737"
  panel-deep: "#06432b"
  panel-tint: "#d2eadc"
  selection-tint: "#a6d5ba"
  work-ground: "#f5f8f6"
  wash: "#edf2ef"
  paper: "#ffffff"
  hairline: "#dfe7e2"
  route-pending: "#cad6cf"
  border-strong: "#a9b8af"
  marker-pending: "#7d9086"
  ink-dark-dim: "#56695e"
  ink-dark-soft: "#405047"
  ink-dark: "#17231c"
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
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    padding: "24px 16px 20px"
    width: "{spacing.app-rail-width}"
  app-nav-link:
    textColor: "{colors.ink-soft}"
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
---

# Design System: Kyu

## Overview

**Creative North Star: "Rambu Petunjuk Jurusan"**

Setiap panggilan diperlakukan seperti rambu petunjuk jurusan di jalan raya: kode antrian adalah "tujuan", panah dan nama loket adalah "arah". Latar ruang adalah hijau rambu yang sangat gelap, dan di atasnya berdiri panel-panel hijau rambu dengan bingkai garis putih di bagian dalam dan sudut membulat. Semua huruf putih, Overpass tebal (turunan Highway Gothic), sehingga layar terbaca seperti papan jalan: satu informasi besar, satu arah jelas, baris-baris kecil di bawahnya seperti baris jarak.

Dunia ini sengaja menolak bentuk standar mesin antrian, yaitu grid kartu navy berisi angka dan label kecil. Kepadatannya rendah dan hierarkinya kasar: satu kode raksasa (sekitar sepertiga tinggi layar), lalu nama loket, lalu sisanya. Warna hampir tunggal; hierarki dibangun lewat ukuran, ketebalan, dan tiga tingkat putih, bukan lewat warna tambahan. Kuning rambu peringatan disimpan untuk satu makna saja: "sedang dipanggil". Setiap panggilan baru hadir dua kali sekaligus, sebagai kedipan kuning pada bingkai dan sebagai chime + suara TTS.

Batasan teknis adalah bagian dari dunia ini, bukan pengecualian: CSS harus jalan di Chrome 49 (Smart TV dan TV box murah), jadi tata letak murni flexbox + `margin`, ukuran memakai satuan viewport, dan font dipasang sebagai file statis per ketebalan.

**Cakupan.** Dunia ini mengatur permukaan publik: layar TV (`web/src/pages/tv/`, satu-satunya permukaan publik yang sudah dibangun), dan ditujukan juga untuk kiosk dan halaman QR pelanggan (`/ambil`, `/lacak/:publicId`). Ketiganya memakai CSS Modules sendiri. Kecuali disebut `app.html`, setiap aturan di dokumen ini berlaku untuk permukaan publik.

**Petugas dan admin (`app.html`): palet Kyu dan Overpass saja.** Halaman petugas dan admin memakai Mantine dengan tema kustom (`web/src/app/theme.js`) dalam mode terang. Yang diwarisi dari dunia rambu hanya palet (skala hijau `kyu` sepuluh tingkat dengan shade 7 = `panel` sebagai warna utama, abu-abu yang ditarik sedikit ke hijau), Overpass, angka tabular, pelat prefix layanan (warnanya dibalik untuk latar terang), dan arti kuning sebagai "sedang dipanggil". Bentuk rambu (panel bergaris dalam, sudut ganda, panah rambu sebagai hiasan), kode raksasa, ukuran `vmin`, dan batasan Chrome 49 tidak berlaku di sini. Admin sudah dibangun (`web/src/pages/admin/`): rail kiri hijau malam, area kerja terang bertint hijau, dan halaman pertama berupa jalur persiapan dengan halte bulat. Halaman petugas baru berupa kerangka; ia memakai tema yang sama, tetapi susunannya belum dibangun dan belum dicatat di sini.

**Key Characteristics:**
- Panel hijau rambu bergaris putih di dalam, di atas latar hijau sangat gelap.
- Satu kode raksasa per layar, dipasangkan dengan panah SVG dan nama loket.
- Overpass 600/800 saja di layar publik, angka tabular di mana pun; `app.html` menambah 400 untuk teks isi.
- Kuning hanya berarti "sedang dipanggil", di layar publik maupun di `app.html`.
- Semua ukuran mengikuti layar (`vmin`, kode utama `vh`), satu susunan untuk landscape, portrait, dan monitor kecil.
- Panggilan selalu terlihat dan terdengar.
- Admin: rail hijau malam, area kerja terang bertint hijau, tombol utama hijau rambu, pelat prefix hijau di setiap tabel, jalur persiapan berhalte bulat.

## Colors

Palet rambu jalan: dua hijau untuk ruang dan papan, putih untuk garis dan huruf, satu kuning peringatan. `app.html` memakai hijau yang sama sebagai skala tema Mantine di atas kertas terang bertint hijau, dengan merah hanya untuk masalah.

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

### Primary `app.html` (petugas dan admin)
Tema Mantine memakai skala `kyu` sepuluh tingkat (#e9f5ee sampai #06432b) dengan `primaryShade: 7`, jadi warna utama Mantine adalah `panel` yang sama dengan layar TV.
- **Hijau Papan Rambu** (`panel`): tombol utama, tautan, navigasi aktif di rail, pelat prefix, halte selesai dan garis jalur yang sudah dilalui. Putih di atasnya 6,66:1; `panel` sebagai teks di atas putih juga 6,66:1.
- **Hijau Rambu Ditekan** (`panel-pressed`, shade 8): hover tombol utama.
- **Hijau Rambu Pekat** (`panel-deep`, shade 9): huruf badge "Aktif" di atas `panel-tint` (8,96:1).
- **Hijau Pucat** (`panel-tint`, shade 1): latar badge "Aktif" dan halo di sekeliling halte yang sedang dituju.
- **Hijau Seleksi** (`selection-tint`, shade 2): warna seleksi teks di `app.html`, dengan huruf `ink-dark` (9,93:1).

### Neutral `app.html`
Abu-abu tema ditarik sedikit ke hijau supaya garis dan teks redup tidak terasa dingin di samping hijau rambu.
- **Hijau Malam** (`ground`): rail kiri admin, header HP, latar halaman masuk, dan latar pratinjau logo (karena logo paling sering tampil di layar TV). Huruf di atasnya `ink` (15,5:1) dan `ink-soft` (11,78:1).
- **Kertas Bertint** (`work-ground`, gray-0): latar area kerja admin.
- **Kertas** (`paper`): permukaan tabel, kartu layar, panel halte yang dituju, kartu masuk, dan tombol default.
- **Basuhan** (`wash`, gray-1): latar badge "Nonaktif" dan kotak secret webhook.
- **Garis Rambut** (`hairline`, gray-2): garis 1px kartu putih, latar pelat prefix nonaktif.
- **Jalur Belum Dilalui** (`route-pending`, gray-3): garis jalur persiapan sebelum halte selesai. Dekoratif, bukan pembawa status.
- **Garis Tegas** (`border-strong`, gray-4): garis tombol default bawaan Mantine dan jempol scrollbar. Tidak dipakai untuk penanda status karena kontrasnya di atas putih hanya 2.07:1.
- **Cincin Halte** (`marker-pending`, gray-5): cincin halte yang belum dikerjakan, 3.38:1 di atas putih supaya status "belum" tetap terlihat.
- **Tinta Redup** (`ink-dark-dim`, gray-6): teks `dimmed` Mantine (deskripsi halaman, keterangan halte belum selesai, label baris tabel di HP). 5,49:1 di atas `work-ground`, 5,87:1 di atas `paper`.
- **Tinta Sedang** (`ink-dark-soft`, gray-7): judul kolom tabel (8,55:1 di atas `paper`) dan huruf pelat nonaktif (6,78:1 di atas `hairline`).
- **Tinta** (`ink-dark`, gray-9 dan `black` tema): teks isi `app.html` (15,18:1 di atas `work-ground`).

### Status `app.html`
- **Merah Perlu Dibereskan** (`attention`, red-9): halte bermasalah (isi penanda dengan tanda "!" putih, 5,46:1), kalimat masalah di halte (5,1:1 di atas `work-ground`), pesan validasi, dan huruf Alert error di atas `attention-tint` (4,51:1). Merah, bukan kuning, karena kuning milik "dipanggil".
- **Merah Pucat** (`attention-tint`, red-1): halo di sekeliling halte bermasalah dan latar Alert error.

### Named Rules
**The Kuning Hanya Dipanggil Rule.** `warn` hanya menandai tiket berstatus dipanggil: bingkai, cincin dalam, label `DIPANGGIL`, dan kedipan. Tidak untuk dekorasi, aksen, atau tombol. Satu-satunya pemakaian lain di build layar TV adalah warna seleksi teks.

**The Hijau Satu Keluarga Rule.** Di layar publik tidak ada warna permukaan selain `ground` dan `panel`. Hierarki dibuat dengan `ink`, `ink-soft`, `ink-faint`, bukan dengan hue baru.

**The Palet Kyu Saja Rule.** `app.html` hanya memakai skala `kyu` dan abu-abu bertint hijau dari tema. Satu-satunya hue lain adalah merah `attention` untuk masalah dan error; kuning tidak dipakai sama sekali sampai ada status "dipanggil" di daftar tiket.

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
- **Jumlah loket menentukan susunan, bukan ukuran layar:** satu loket, rambu loket disembunyikan karena hanya mengulang rambu utama; dua loket, ditumpuk satu kolom; tiga atau lebih, dua kolom kompak dengan jarak 1.8vmin antar kolom dan 1.4vmin antar baris.
- **Jarak antar rambu:** 1.8vmin (`sign-gutter`). Jarak dari tepi panel ke garis putih: 0.7vmin (`sign-inset`).
- **Teks panjang:** nama usaha dan nama layanan dipotong satu baris dengan elipsis; nama loket di rambu loket dipotong di dua baris; daftar "Sebelumnya" membungkus ke baris berikutnya.

### Named Rules
**The Tanpa Grid Rule.** Flexbox, `margin`, `calc()`, dan satuan `vh`/`vw`/`vmin` biasa. Tidak ada fitur layout yang tidak dikenal Chrome 49.

**The Satu Layar Rule.** Halaman publik tidak pernah scroll; isi yang berlebih dipotong di dalam rambunya, bukan mendorong layar.

### Layout `app.html`
`app.html` tidak terikat Chrome 49: `gap`, Grid bawaan komponen Mantine, dan `AppShell` boleh dipakai. Ukuran memakai px dan skala spasi Mantine; halaman boleh scroll.

- **Kerangka admin:** rail kiri 248px (`app-rail-width`) setinggi layar, padding 24px 16px 20px; nama usaha dan peran "Admin Kyu" di atas, enam tautan dengan jarak 4px, nama pengguna dan tombol Keluar di dasar rail di atas garis pemisah putih 18%.
- **Area kerja:** latar `work-ground`, isi selebar maksimal 1080px (`app-content-max`), rata kiri, padding 40px 48px 72px (`app-page`). Kepala halaman: judul dan deskripsi di kiri, aksi utama di kanan, membungkus bila sempit.
- **Jalur persiapan:** daftar halte selebar maksimal 760px, jarak antar halte 32px (`app-stop-gap`), penanda bulat 29px dengan jarak 20px (`app-stop-marker-gap`) ke isi halte.
- **Form:** di drawer kanan (ukuran `md`), atau satu kolom selebar maksimal 720px dengan jarak 20px untuk Pengaturan.
- **HP (di bawah 48em):** rail berubah jadi laci yang dibuka dari header hijau malam setinggi 56px; padding isi 24px 16px 56px (`app-page-mobile`); judul halaman 26px.

**The Tabel Bertumpuk Rule.** Di bawah 48em tabel admin tidak di-scroll ke samping: kepala tabel disembunyikan, setiap baris jadi blok dengan sel pertama (nama) di atas, sel lain di bawahnya berlabel dari `data-label` ("Jam ambil: …") dalam 14px, dan tombol aksi di kanan dengan tinggi minimal 44px.

## Elevation & Depth

Hampir datar. Kedalaman datang dari kontras dua hijau (papan terang di atas latar gelap), bukan dari lapisan bayangan. Setiap rambu membawa satu bayangan jatuh yang lembut agar papan terasa berdiri sedikit di depan latar; selain itu tidak ada tingkat elevasi lain.

### Shadow Vocabulary
- **Bayangan papan** (`box-shadow: 0 1.2vmin 3vmin rgba(0, 0, 0, 0.35)`): di bawah setiap rambu. Satu nilai untuk semua ukuran rambu.
- **Cincin panggilan** (`box-shadow: inset 0 0 0 0.9vmin #ffc72c`): di dalam bingkai rambu utama saat sedang memanggil, menebalkan garis kuning. Ini penanda status, bukan elevasi.

### Named Rules
**The Satu Bayangan Rule.** Rambu punya satu bayangan jatuh yang sama; elemen di dalam rambu (label, pelat, tombol) datar.

### Elevation `app.html`
Datar, dengan pelapisan nada: area kerja `work-ground`, di atasnya permukaan `paper` bergaris 1px `hairline` (tabel, kartu layar, panel halte yang dituju). Rail hijau malam memisahkan navigasi dari area kerja dengan warna, bukan bayangan. Satu-satunya `box-shadow` yang ditulis admin adalah halo status pada penanda halte; drawer dan modal memakai bayangan bawaan Mantine.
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

### Rail Admin (Navigation `app.html`)
Navigasi admin berdiri di atas hijau malam, sisa permukaan terang.
- **Style:** latar `ground`, nama usaha App Title putih di atas, "Admin Kyu" 14px `ink-soft` di bawahnya.
- **Tautan:** App Nav `ink-soft`, padding 10px 12px 8px, sudut 8px. Hover: latar putih 8% dan huruf putih. Aktif: isian `panel` datar dengan huruf putih, tanpa bingkai atau garis dalam.
- **Fokus:** outline putih 2px dengan jarak 2px, untuk tautan dan tombol Keluar.
- **Kaki:** nama pengguna 14px `ink-soft` (elipsis) dan tombol Keluar bergaris putih 40%, sudut 6px, 600 14px; hover latar putih 10%.
- **HP:** header 56px hijau malam dengan burger putih dan nama usaha 800; rail menjadi laci dan tertutup setelah tautan dipilih.

### Buttons `app.html`
- **Shape:** sudut 8px (`app-control`), tinggi 36px, padding samping 18px (ukuran `sm` Mantine); tombol masuk ukuran `md` (42px) selebar kartu.
- **Primary:** isian `panel`, huruf putih; hover `panel-pressed`. Dipakai untuk satu aksi utama per tempat: tombol halte pertama yang belum selesai, "Tambah …" di kepala halaman, Simpan di drawer, Masuk.
- **Default:** latar `paper`, garis `border-strong` bawaan Mantine, huruf `ink-dark`; hover `work-ground`. Untuk "Ubah" di baris tabel, Batal, dan tombol halte lain.
- **Focus:** cincin fokus bawaan Mantine (outline 2px warna utama, jarak 2px).

### Pelat Prefix `app.html`
Pelat dari layar TV, dibalik untuk latar terang: isian `panel`, huruf putih App Plate, tinggi 24px, lebar minimal 30px, padding 2px 6px 0, sudut 5px. Layanan nonaktif: latar `hairline`, huruf `ink-dark-soft`. Muncul di setiap sel layanan tabel dan di chip layanan halte (chip `paper` bergaris `hairline`, sudut 8px, padding 4px 12px 4px 4px, nama 600).

### Badge Status
Pil bawaan Mantine, 600 tanpa huruf kapital. "Aktif": varian `light` warna utama (`panel-tint` / `panel-deep`). "Nonaktif": `light` abu-abu (`wash` / `ink-dark`). Peran pengguna memakai varian `outline` (Admin hijau, Petugas abu-abu).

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

### Halaman Masuk
Latar `ground` penuh layar; logo usaha (tinggi 40px) dan nama usaha putih 800 22px di atas kartu `paper` selebar 400px, sudut 12px, padding 28px 28px 32px. Judul "Masuk" 800 26px, satu kalimat tujuan dalam `ink-dark-dim`, lalu username, password, Alert error, dan tombol Masuk primary selebar kartu.

## Do's and Don'ts

### Do:
- **Do** bungkus setiap blok informasi publik sebagai rambu: panel `panel` (#0a6a42) sudut 2.4vmin, jarak 0.7vmin, garis putih 0.5vmin sudut 1.8vmin.
- **Do** simpan `warn` (#ffc72c) untuk status dipanggil saja, dengan huruf `ground` (#062a1b) di atasnya.
- **Do** pakai Overpass 600/800 dari file woff2 statis lokal dan angka tabular di semua angka di layar publik.
- **Do** buat kode antrian sebesar mungkin: 30–40% tinggi layar, di-fit ke lebar rambu.
- **Do** gambar panah sebagai path SVG panah rambu dengan `fill: currentColor`.
- **Do** ukur dengan `vmin` (dan `vh` untuk kode utama), susun dengan flexbox + `margin`, dan uji landscape, portrait, serta monitor kecil (1024×600).
- **Do** tampilkan setiap panggilan dua kali sekaligus: kedipan kuning bertahap dan chime + TTS.
- **Do** tampilkan nama dan logo usaha pelanggan sebagai identitas; Kyu hanya kredit kecil.
- **Do** ambil semua warna dan huruf `app.html` dari tema `web/src/app/theme.js` (skala `kyu` dengan shade 7 = `panel`, abu-abu bertint hijau, Overpass 400/600/800), lewat token Mantine (`kyu`, `gray`, `red.9`, `dimmed`), bukan hex baru.
- **Do** tampilkan pelat prefix (`panel`, huruf putih 800 14px, sudut 5px) di setiap tempat admin menyebut layanan; pelat `hairline` untuk layanan nonaktif.
- **Do** batasi tombol primary `panel` pada satu aksi utama per tempat; aksi lain memakai varian default.
- **Do** tandai masalah di `app.html` dengan `attention` (#c92a2a) plus ikon SVG atau teks, bukan dengan kuning.
- **Do** tumpuk tabel admin di bawah 48em dengan `data-label`, dan beri tombol aksi tinggi minimal 44px.

### Don't:
- **Don't** kembali ke bentuk mesin antrian standar: grid kartu navy berisi angka dan label kecil.
- **Don't** pakai CSS Grid, `gap`, `clamp()`, `min()`/`max()`, `aspect-ratio`, `:is()`/`:where()`/`:has()`, satuan `dvh`/`svh`/`lvh`, atau container query di TV, kiosk, dan halaman QR.
- **Don't** pakai animasi geser atau fade untuk panggilan; kedipan bertahap (`steps`) adalah satu-satunya gerak, dan mati saat reduced motion.
- **Don't** pakai karakter "→" atau ikon font untuk arah.
- **Don't** tambahkan warna permukaan atau aksen baru di layar publik di luar dua hijau, putih, dan kuning.
- **Don't** pakai `warn` untuk dekorasi, tombol, atau peringatan non-panggilan (status koneksi memakai rambu mini hijau).
- **Don't** pakai `ink-faint` (#8fb8a0) untuk teks kecil di atas `panel`; kontrasnya hanya 3,02:1.
- **Don't** import Mantine di `src/pages/tv`, `kiosk`, atau `ticket`.
- **Don't** tiru bentuk rambu di `app.html`: tanpa bingkai garis dalam di navigasi aktif atau kartu, tanpa panah rambu sebagai hiasan, tanpa kode raksasa. Navigasi aktif cukup isian `panel` datar.
- **Don't** bawa aturan Chrome 49 dan ukuran `vmin` ke `app.html`; di sana `gap`, komponen Mantine, dan px dipakai biasa.
- **Don't** pakai `warn` (kuning) di `app.html` untuk peringatan, error, atau halte bermasalah.
- **Don't** render Overpass 500 atau 700 di `app.html`; hanya 400, 600, dan 800 yang dipasang.
