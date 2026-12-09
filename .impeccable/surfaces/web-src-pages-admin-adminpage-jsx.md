---
version: 1
slug: "web-src-pages-admin-adminpage-jsx"
primary_target: "web/src/pages/admin/AdminPage.jsx"
related_targets: ["web/app.html","web/src/app/main.jsx"]
---

# Halaman admin

Scope: `/admin` dan sub-halamannya (web/app.html, web/src/pages/admin). Mode: operate. Build path: code-led (tanpa image generation).

Audience dan tugas: pemilik usaha UMKM, di PC/laptop toko atau klinik pada siang hari, membuka admin sesekali untuk menyiapkan Kyu pertama kali, lalu mengubah layanan, loket, petugas, dan pengaturan bila perlu. Bukan pengguna teknis.

Konten: `/settings`, `/services?includeInactive=true`, `/service-points`, `/users`, `/webhooks`, `/tickets` hari ini. Login JWT, role admin.

Batasan: Mantine (hanya di app.html), palet dan Overpass dari DESIGN.md, tidak perlu Chrome 49. Kuning tetap hanya untuk status "dipanggil". Pesan error API ditampilkan apa adanya (sudah berbahasa Indonesia).

## Direction contract

THESIS: Admin adalah jalur persiapan: halaman pertama menunjukkan rute setup berurutan dengan status tiap halte, sehingga pemilik tahu langkah berikutnya tanpa membaca dokumentasi. Menolak dashboard grid kartu statistik.

OWN-WORLD: Rail kiri hijau gelap (`ground`) dengan teks putih Overpass, area kerja terang dengan tint hijau sangat muda, tombol utama hijau rambu (`panel`). Pelat prefix layanan (hijau berhuruf putih) dipakai di semua tabel. Garis jalur hijau dengan halte bulat: selesai terisi hijau bertanda centang SVG, belum selesai berupa cincin.

STORY: Pemilik membuka admin, melihat halte mana yang belum selesai, menekan tombol di halte itu, mengisi form di drawer samping, lalu kembali dan melihat halte berubah selesai. Bagian lain (Layanan, Loket, Petugas, Pengaturan, Webhook) adalah tabel + drawer yang lazim.

FIRST VIEWPORT: Rail kiri ~240px: nama usaha, navigasi 6 item, tombol keluar di bawah. Area kerja: judul "Persiapan", satu baris ringkas angka hari ini (tiket, menunggu, selesai) sebagai teks, lalu jalur 5 halte: Usaha, Layanan, Loket, Petugas, Layar TV & QR. Aksi utama adalah tombol terisi pada halte pertama yang belum selesai; halte lain memakai tombol ringan.

FORM: jalur persiapan (posisi 4 dari 7 kandidat struktur). seed:2ec15730d7fb0674

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Momen yang diingat: jalur hijau dengan halte yang berubah jadi centang.

Belum diputuskan: halaman laporan/riwayat tiket, ganti password sendiri.
