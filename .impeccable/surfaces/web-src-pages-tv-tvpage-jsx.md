---
version: 1
slug: "web-src-pages-tv-tvpage-jsx"
primary_target: "web/src/pages/tv/TvPage.jsx"
related_targets: ["web/tv.html"]
---

# Layar TV

Scope: `/tv` (web/tv.html, web/src/pages/tv). Mode: operate. Build path: code-led (tanpa image generation).

Audience dan tugas: pelanggan di ruang tunggu, dilihat sekilas dari 3–8 meter, oleh siapa saja termasuk lansia. Tugasnya cuma satu: tahu apakah nomornya sudah dipanggil dan harus ke loket mana. Umumnya 1–4 loket. Layar bisa landscape, portrait, atau monitor kecil.

Konten: `/api/v1/display` + `/api/v1/settings` (businessName, logoUrl, ttsTemplate, ttsVoice), lalu update lewat Socket.IO. Tanpa nama atau nomor HP pelanggan.

Batasan: latar gelap, kode 30–40% tinggi layar, tabular-nums, tanpa animasi geser, CSS Chrome 49 (flexbox + margin, tanpa grid/gap/clamp/min/max/aspect-ratio).

## Direction contract

THESIS: Setiap panggilan adalah rambu petunjuk jurusan: kode antrian sebagai "tujuan", panah dan nama loket sebagai arah. Layar ini menolak bentuk standar mesin antrian, yaitu grid kartu navy berisi angka dan label kecil.

OWN-WORLD: Latar hijau rambu yang sangat gelap, panel hijau rambu dengan bingkai garis putih di dalam dan sudut membulat, huruf putih Overpass (turunan Highway Gothic) tebal. Kuning rambu peringatan hanya untuk status "sedang dipanggil". Panah digambar sebagai SVG rambu, bukan glyph.

STORY: Pelanggan melihat kode besar dan langsung tahu harus ke loket mana. Loket lain dan jumlah orang yang menunggu terbaca seperti baris jarak di rambu. Saat panggilan baru, layar berbunyi chime + suara TTS dan bingkai panel berkedip kuning.

FIRST VIEWPORT: Landscape: panel rambu utama di kiri (~62% lebar) berisi kode terakhir dipanggil (tinggi ~32vh) dan baris panah + nama loket di bawahnya. Kolom kanan berisi rambu kecil per loket (kode aktif / "Kosong"), lalu daftar "menunggu" per layanan. Strip atas berisi logo + nama usaha dan jam. Portrait: panel utama di atas, loket dan antrian disusun di bawahnya. Tidak ada aksi utama kecuali "Nyalakan suara" saat audio belum diizinkan browser.

FORM: rambu petunjuk jurusan (posisi 3 dari 7 kandidat). seed:095e8bef5b7c4a38

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Momen yang diingat: kode raksasa di atas rambu hijau dengan panah ke loket.

Belum diputuskan: chime custom per usaha, tampilan video/promosi.
