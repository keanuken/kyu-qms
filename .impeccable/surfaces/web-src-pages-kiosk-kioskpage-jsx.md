---
version: 1
slug: "web-src-pages-kiosk-kioskpage-jsx"
primary_target: "web/src/pages/kiosk/KioskPage.jsx"
related_targets: ["web/src/pages/kiosk/QrCode.jsx","web/kiosk.html"]
---

# Kiosk ambil nomor

Scope: `/kiosk` (web/kiosk.html, web/src/pages/kiosk). Mode: operate. Build path: code-led.

Audience dan tugas: pelanggan yang datang tanpa scan QR, termasuk lansia dan orang yang tidak membawa HP, berdiri di depan layar sentuh di dekat pintu masuk. Tugasnya satu: sentuh layanan, dapat nomor, lalu pergi duduk. Layar kemudian kembali ke awal untuk orang berikutnya tanpa ada yang menyentuh.

Perangkat: layar sentuh murah atau tablet Android di stand, sering di browser lama (Chrome 49), bisa landscape atau portrait. Tidak ada keyboard fisik; printer struk belum ada di cakupan ini.

Konten: `/settings` (nama dan logo usaha), `/services` (layanan aktif, jam buka, field tambahan), `/display` (jumlah menunggu per layanan), `POST /tickets` dengan source `kiosk`, realtime Socket.IO untuk jumlah menunggu.

Keputusan: nama dan nomor WhatsApp tidak ditanyakan di kiosk, karena mengetik di layar sentuh memperlambat antrean di depan kiosk; pelanggan yang ingin dipantau di HP memindai QR di layar hasil. Field tambahan layanan tetap ditanyakan, karena itu data yang diminta admin. Layanan tanpa field tambahan langsung mengeluarkan nomor dengan satu sentuhan.

Batasan: dunia "Rambu Petunjuk Biru" dari DESIGN.md versi layar publik (latar biru malam, rambu biru bergaris putih, kuning hanya untuk dipanggil sehingga tidak muncul di kiosk), CSS Modules, Chrome 49 (flexbox + margin, tanpa gap/grid/clamp/min/max/aspect-ratio), ukuran `vmin`, tanpa Mantine.

## Direction contract

THESIS: Kiosk adalah papan jurusan di terminal: setiap layanan adalah rambu jurusan yang bisa disentuh, dan nomor yang keluar adalah rambu yang sama dengan yang nanti muncul di layar TV.

OWN-WORLD: Latar `ground` biru malam seperti TV (kiosk berdiri di ruang yang sama dan dibaca sebagai satu sistem dengan TV), rambu `panel` bergaris putih di dalam, pelat prefix putih berhuruf biru, panah rambu SVG, Overpass 600/800, angka tabular. Tombol utama di luar rambu berupa pelat putih berhuruf `panel`.

STORY: Layar awal memuat nama usaha, satu kalimat "Sentuh layanan yang Anda tuju", lalu rambu-rambu jurusan sebesar mungkin dengan jumlah yang menunggu. Sentuh satu rambu, nomor langsung keluar (atau isi field tambahan dulu). Layar hasil menampilkan rambu nomor raksasa, berapa orang di depan, dan QR untuk memantau di HP, lalu kembali sendiri ke awal setelah 20 detik.

FIRST VIEWPORT: semua layanan terlihat tanpa menggulir untuk jumlah layanan yang umum (sampai 6 di landscape, 5 di portrait). Tidak ada sambutan, ilustrasi, atau langkah-langkah bernomor.

FORM: turunan rambu layar TV untuk layar sentuh. seed: none. Bukan pin dari pemilik: ini keputusan pembangun, karena kiosk berdiri di samping TV dan nomor yang keluar harus dikenali sama persis di TV.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Momen yang diingat: rambu nomor raksasa milik sendiri, dengan QR di sebelahnya.
