---
version: 1
slug: "web-src-pages-ticket-taketicketpage-jsx"
primary_target: "web/src/pages/ticket/TakeTicketPage.jsx"
related_targets: ["web/src/pages/ticket/TrackTicketPage.jsx","web/ticket.html"]
---

# Halaman pelanggan: ambil dan lacak antrian

Scope: `/ambil` dan `/lacak/:publicId` (web/ticket.html, web/src/pages/ticket). Mode: operate. Build path: code-led.

Audience dan tugas: pelanggan yang scan QR di pintu masuk dengan HP sendiri (termasuk HP Android lama dan lansia), di ruang tunggu atau di luar ruangan (bengkel, cuci motor). Tugasnya: pilih layanan, dapat nomor, lalu menunggu sambil sesekali melihat HP sampai dipanggil.

Konten: `/settings` (nama dan logo usaha), `/services` (layanan aktif, jam buka, field tambahan), `/display` (jumlah menunggu per layanan), `POST /tickets` dengan source `qr`, `/tickets/track/:publicId`, realtime Socket.IO.

Keputusan pengguna: nama dan nomor WhatsApp opsional; field tambahan layanan tetap mengikuti pengaturan admin. Kalau HP yang sama masih punya tiket aktif hari ini, `/ambil` menampilkan tiket itu dulu, dengan pilihan "Ambil nomor lain".

Batasan: dunia "Rambu Petunjuk Biru" dari DESIGN.md (rambu biru bergaris putih di atas kertas putih, kuning hanya untuk dipanggil), CSS Modules, Chrome 49 (flexbox + margin, tanpa gap/grid/clamp), tanpa Mantine.

## Direction contract

THESIS: Nomor antrian di HP adalah rambu kecil yang sama dengan di layar TV, sehingga pelanggan mengenali nomornya di dua tempat. Tidak ada kartu tiket bergaya struk atau aplikasi bank.

OWN-WORLD: Latar `paper` putih (HP dipakai di ruang terang), papan `panel` biru bergaris putih di dalam, pelat prefix putih berhuruf biru, panah rambu SVG, Overpass 600/800, angka tabular. Kuning hanya saat nomor dipanggil (bingkai, label DIPANGGIL, kedipan bertahap).

STORY: Scan QR, lihat daftar layanan sebagai rambu jurusan dengan jumlah yang menunggu, tekan satu, isi nama bila mau, tekan "Ambil nomor", lalu halaman berganti menjadi rambu nomor milik sendiri yang memberi tahu berapa orang di depan. Saat dipanggil, rambu berubah kuning dengan panah ke loket.

FIRST VIEWPORT: `/ambil`: nama usaha, judul "Ambil nomor antrian", lalu rambu layanan yang langsung bisa ditekan. `/lacak`: rambu nomor dengan kode sebesar mungkin, lalu satu kalimat status besar.

FORM: turunan langsung rambu layar TV untuk layar HP. seed: none. Bukan pin dari pemilik: ini keputusan pembangun, karena alurnya sempit (pilih, isi, ambil, tunggu) dan nomor di HP harus terbaca sama dengan rambu di TV. Kalau pemilik ingin bentuk lain, roll ulang dengan concept-seed.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Momen yang diingat: rambu nomor sendiri berubah kuning dengan panah ke loket.
