# Arsitektur Kyu

## Pola MVC

```
src/
├── app.js              Express app: middleware, Swagger, routes, tampilan (web/dist), error handler
├── server.js           Titik masuk: siapkan database, buat admin, jalankan HTTP + Socket.IO
├── config/
│   ├── index.js        Baca .env
│   └── database.js     Koneksi Sequelize + SQLite, antrean transaksi tulis
├── models/             M: tabel + logika bisnis
├── controllers/        C: terima request, panggil model, kirim response
├── routes/             Pemetaan URL ke controller + middleware
├── validators/         Skema zod untuk body/query
├── middlewares/        auth, validasi, error handler
├── services/           Infrastruktur: webhook, realtime, event, waktu
└── seeders/            Data demo

web/                    V: tampilan (React + Vite), punya package.json sendiri
├── pages.json          Peta URL → file HTML, dipakai Express dan Vite
├── tv.html             Entry layar TV          → /tv
├── kiosk.html          Entry kiosk             → /kiosk
├── ticket.html         Entry halaman pelanggan → /ambil, /lacak/:publicId
├── app.html            Entry petugas + admin   → /petugas, /admin
├── vite.config.js
└── src/
    ├── app/            Router, tema Mantine, login, dan klien API untuk petugas dan admin
    ├── fonts/          Overpass woff2 statis, dipakai semua halaman
    └── pages/
        ├── tv/         CSS Modules sendiri
        ├── kiosk/      CSS Modules sendiri
        ├── ticket/     CSS Modules sendiri, mobile-first
        ├── operator/   Mantine
        └── admin/      Mantine
```

### Tampilan

`vite build` menghasilkan `web/dist`. Express menyajikannya lewat `express.static`, jadi produksi tetap satu proses dan satu port.

- **Multi-page, bukan satu SPA.** Tiap kelompok halaman punya entry HTML sendiri, supaya halaman QR di HP pelanggan tidak ikut mengunduh Mantine dan CSS Mantine tidak bocor ke layar TV.
- **Pemetaan URL** ada di `web/pages.json` berdasarkan segmen pertama path (`/lacak/abc` → `ticket.html`). Path yang tidak ada di peta, termasuk `/api/...` yang salah, tetap dijawab 404 JSON.
- **Cache:** file di `web/dist/assets` namanya mengandung hash, jadi di-cache satu tahun. HTML selalu `no-cache` supaya update langsung terpakai.
- **Browser lama:** `@vitejs/plugin-legacy` membuat bundle kedua untuk browser Smart TV / Android TV box lama (batas bawah Chrome 49). Browser modern tidak mengunduhnya. CSS diturunkan lewat `build.cssTarget`.
- Kalau `web/dist` belum ada, halaman tampilan dijawab 503 dengan petunjuk menjalankan `npm run build`. API tetap jalan.

Alur satu request:

```
Request → routes → middlewares (auth, validasi) → controller → model → database
                                                      │
                                                      └→ services/events → Socket.IO + webhook
```

Aturan pembagian:

- **Model** berisi aturan bisnis. Contoh: `Ticket.take()`, `Ticket.callNext()`, `ticket.transfer()`. Model tidak tahu soal HTTP.
- **Controller** tipis: ambil data dari request, panggil model, publikasikan event, kirim response.
- **Services** hanya untuk hal di luar database: kirim webhook, pancarkan event Socket.IO, hitung tanggal lokal.

## Siklus status tiket

```mermaid
stateDiagram-v2
  [*] --> waiting: ambil tiket
  waiting --> called: panggil berikutnya / panggil nomor ini
  called --> called: panggil ulang (maks 3x)
  called --> serving: pelanggan datang
  called --> skipped: tidak datang
  called --> transferred: transfer
  serving --> done: selesai
  serving --> transferred: transfer
  transferred --> [*]: tiket baru (waiting) di layanan tujuan
  done --> [*]
  skipped --> called: pelanggan kembali, dipanggil lagi
  skipped --> [*]
```

## ERD

```mermaid
erDiagram
  SERVICES ||--o{ TICKETS : punya
  SERVICES ||--o{ QUEUE_SEQUENCES : counter_harian
  SERVICES ||--o{ QUEUE_RESETS : reset_antrian
  USERS |o--o{ QUEUE_RESETS : mereset
  SERVICES }o--o{ SERVICE_POINTS : service_point_services
  SERVICE_POINTS |o--o{ TICKETS : memanggil
  USERS |o--o{ TICKETS : melayani
  TICKETS |o--o{ TICKETS : transfer_dari
  TICKETS ||--o{ TICKET_EVENTS : log

  SERVICES {
    int id PK
    string prefix UK "A, B, R"
    string name
    boolean is_active
    string open_at "HH:mm"
    string close_at "HH:mm"
    int daily_quota "null = tanpa batas"
    json form_fields
  }
  SERVICE_POINTS {
    int id PK
    string name "Loket 1, Meja 12"
    string type "counter, table, bay, chair, room"
    int capacity
    boolean is_active
  }
  SERVICE_POINT_SERVICES {
    int service_point_id PK, FK
    int service_id PK, FK
  }
  USERS {
    int id PK
    string name
    string username UK
    string password_hash
    string role "admin, operator"
    boolean is_active
  }
  QUEUE_SEQUENCES {
    int service_id PK, FK
    date queue_date PK
    int last_number
  }
  QUEUE_RESETS {
    int id PK
    int service_id FK
    date queue_date
    int after_number "kode = number - after_number"
    int after_ticket_id "tiket lebih lama milik antrian sebelumnya"
    int user_id FK
    datetime created_at
  }
  TICKETS {
    int id PK
    uuid public_id UK
    int service_id FK
    date queue_date
    int number "null untuk hasil transfer"
    string code "A-012"
    string status
    string source "staff, card, qr, kiosk, api"
    string customer_name
    string customer_phone "62812..."
    json attributes
    int service_point_id FK
    int served_by FK
    int transferred_from_id FK
    int recall_count
    datetime called_at
    datetime serving_at
    datetime finished_at
  }
  TICKET_EVENTS {
    int id PK
    int ticket_id FK
    string type
    int service_point_id
    int user_id
    datetime created_at
  }
  WEBHOOKS {
    int id PK
    string url
    string secret
    json events
    boolean is_active
    int last_status_code
    string last_error
    datetime last_delivered_at
  }
  SETTINGS {
    string key PK
    json value
  }
```

Catatan desain:

- **`queue_sequences`** menyimpan nomor terakhir per layanan per hari. Nomor reset otomatis karena kuncinya `service_id + queue_date`, tanpa cron.
- **Unique index `(service_id, queue_date, number)`** di `tickets` menjadi pengaman terakhir terhadap nomor dobel. Tiket hasil transfer memakai `number = null` sehingga tidak bentrok.
- **`service_points`** sengaja dibuat umum. Nomor meja restoran, bay bengkel, dan kursi barber semuanya titik layanan, jadi tidak perlu kolom khusus seperti `table_number`.
- **`attributes` + `form_fields`** menampung data yang berbeda per jenis usaha (pax, plat nomor, nomor RM). Kalau suatu field mulai sering dipakai untuk filter atau laporan, pindahkan menjadi kolom biasa.
- **`ticket_events`** adalah log semua perubahan. Dipakai untuk audit dan nantinya laporan (rata-rata waktu tunggu = `called_at - created_at`, lama layanan = `finished_at - serving_at`).
- **`settings`** berbentuk key-value supaya opsi baru tidak butuh perubahan tabel.

## Konkurensi di SQLite

SQLite hanya mengizinkan satu proses menulis dalam satu waktu. Kyu menangani ini dengan dua cara:

1. **Antrean transaksi tulis di dalam proses** (`writeTransaction` di `config/database.js`). Semua transaksi yang mengubah tiket dijalankan bergantian dengan `BEGIN IMMEDIATE`. Tanpa antrean ini, banyak transaksi yang menunggu kunci bisa menahan seluruh thread pool `sqlite3` sehingga transaksi pemegang kunci tidak bisa lanjut (deadlock sampai timeout).
2. **Busy timeout 5 detik** di setiap koneksi untuk penulisan kecil di luar antrean (misalnya status webhook).

Konsekuensinya, Kyu dirancang berjalan **satu proses**. Jangan jalankan dengan cluster/PM2 multi-instance pada file database yang sama.

Mode WAL diaktifkan supaya pembacaan (layar TV, daftar tiket) tidak terhalang penulisan.

## Skema database

Saat ini tabel dibuat dengan `sequelize.sync()` ketika server start. Ini cukup untuk tahap awal. Sebelum rilis v1.0, perubahan skema harus dipindah ke migration (misalnya Umzug atau sequelize-cli) supaya data pengguna yang sudah ada tidak rusak saat update.

## Realtime dan webhook

Setiap perubahan tiket memanggil `events.publish(eventType, ticket)`:

- **Socket.IO** menerima versi publik tiket (tanpa nama dan nomor HP) karena layar TV dan HP pelanggan bisa mendengarkannya.
- **Webhook** menerima data lengkap, ditandatangani HMAC, dan dikirim di latar belakang dengan retry. Lihat [webhook.md](webhook.md).
