---
version: 1
slug: "web-src-pages-operator-operatorpage-jsx"
primary_target: "web/src/pages/operator/OperatorPage.jsx"
related_targets: ["web/src/app/LoginPage.jsx","web/src/app/main.jsx","web/app.html"]
---

# Halaman petugas

Scope: `/login` (login tunggal petugas dan admin) dan `/petugas` (web/app.html, web/src/pages/operator). Mode: operate. Build path: code-led.

Audience dan tugas: petugas loket, kasir, mekanik, atau resepsionis yang melayani pelanggan sambil memegang HP atau duduk di depan laptop kasir. Satu tugas utama: panggil nomor berikutnya, layani, selesai, ulangi, ratusan kali sehari. Tugas sampingan: panggil ulang, lewati pelanggan yang tidak datang, transfer ke layanan lain, dan mengambilkan nomor untuk pelanggan yang datang tanpa HP.

Konten: `/service-points` (loket dan layanannya), `/tickets?servicePointId=` dan `/tickets?status=waiting` hari ini, `/services`, aksi `call-next`, `recall`, `serve`, `finish`, `skip`, `transfer`, `POST /tickets` (source `staff`). Realtime lewat Socket.IO.

Batasan: Mantine (hanya di app.html), palet biru dan Overpass dari DESIGN.md, tanpa bentuk rambu. Kuning hanya untuk status "Dipanggil". Petugas boleh melihat nama, nomor WA, dan isian tambahan pelanggan. `/` mengarah ke `/login`; admin masuk dari login yang sama. Petugas dan admin memakai satu bingkai: loket sebagai tab seperti tab browser, admin sebagai satu tab Admin yang disematkan (keputusan pemilik: berganti loket lewat menu terlalu lambat, dan dua menu berbeda untuk pemilik dan petugas membingungkan).

## Direction contract

THESIS: Halaman petugas adalah meja loket: satu nomor yang sedang ditangani, satu tombol yang menjadi langkah berikutnya, dan antrian yang menunggu di sampingnya. Tombol utama selalu berada di tempat yang sama dan namanya berganti mengikuti status (Panggil berikutnya, Mulai layani, Selesai), sehingga tangan petugas tidak perlu mencari.

OWN-WORLD: Dunia `app.html` dari DESIGN.md: kertas putih dan tint biru, tombol utama biru rambu, pelat prefix biru di setiap nomor, label "Dipanggil" kuning. Kode tiket tampil besar (bukan raksasa) dengan angka tabular. Shortcut keyboard ditulis sebagai tombol kecil `kbd` di dalam tombol aksi.

STORY: Petugas masuk, memilih loket sekali (terbuka sebagai tab dan diingat di perangkat), lalu bekerja dari satu layar; loket kedua dibuka sebagai tab baru. Saat kosong, panel nomor menunjukkan berapa orang menunggu dan tombol "Panggil berikutnya". Setelah dipanggil, panel menampilkan kode, layanan, data pelanggan, dan tombol "Mulai layani"; aksi ragu (Panggil ulang, Lewati, Transfer) ada di baris kedua yang lebih ringan. Saat dilayani, tombol utama menjadi "Selesai & panggil berikutnya".

FIRST VIEWPORT: Bar atas bersama: nama usaha, tab Admin (khusus admin), tab loket dengan jumlah menunggu, tombol "+ Loket", lalu nama pengguna dan Keluar. "Ambil nomor" ada di kepala daftar menunggu. Area kerja dua kolom di laptop: kiri panel nomor aktif dengan tombol utama selebar panel; kanan daftar menunggu untuk layanan loket ini. Di HP: panel nomor dulu, daftar menunggu di bawahnya, tombol utama tetap di dalam panel.

FORM: meja loket dengan satu tombol berganti nama. seed: none. Bukan pin dari pemilik: keputusan pembangun karena alurnya tetap (panggil, layani, selesai) dan halaman ini dipakai ratusan kali sehari, jadi pola yang sudah dikenal menang atas ekspresi.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Momen yang diingat: satu tombol biru yang selalu berarti "langkah berikutnya".
