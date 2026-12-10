# REST API Kyu

Base URL: `http://localhost:3000/api/v1`

Cara paling cepat mencoba semua endpoint: buka **Swagger UI** di `http://localhost:3000/docs`, klik **Authorize**, lalu tempel token dari endpoint login.

## Dasar

### Autentikasi

Login dengan `POST /auth/login`, lalu kirim token di setiap request yang butuh login:

```
Authorization: Bearer <token>
```

Ada dua role:

| Role | Bisa |
|---|---|
| `admin` | Semua, termasuk kelola user, layanan, titik layanan, webhook, dan pengaturan |
| `operator` | Memanggil dan memproses tiket, melihat daftar tiket |

### Format response

Response sukses selalu dibungkus `data`:

```json
{ "data": { "id": 1, "code": "A-001" } }
```

Response error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data yang dikirim tidak valid",
    "details": [{ "path": "serviceId", "message": "Invalid input" }]
  }
}
```

| HTTP | Arti |
|---|---|
| `400` | Body/query tidak valid (`VALIDATION_ERROR`, `INVALID_JSON`) |
| `401` | Belum login atau token tidak valid |
| `403` | Role tidak punya akses |
| `404` | Data tidak ditemukan |
| `409` | Bentrok dengan kondisi sekarang (status tiket tidak sesuai, kuota habis, layanan tutup, data duplikat) |
| `422` | Data valid tapi tidak bisa diproses (misalnya transfer ke layanan yang sama) |

`code` di dalam error stabil dan aman dipakai untuk logika di aplikasi klien. `message` berbahasa Indonesia dan boleh langsung ditampilkan ke pengguna.

---

## Auth

### `POST /auth/login`

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Response berisi `token` (JWT, berlaku sesuai `JWT_EXPIRES_IN`) dan `user`.

### `GET /auth/me` 🔒

Data user yang sedang login. Dipakai aplikasi untuk mengecek token masih berlaku.

---

## Users 🔒 admin

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/users` | Daftar user |
| `POST` | `/users` | Tambah user. `password` minimal 6 karakter, `role` default `operator` |
| `PATCH` | `/users/:id` | Ubah nama, role, password, atau `isActive: false` untuk menonaktifkan |

Admin tidak bisa menonaktifkan atau menurunkan role akunnya sendiri (`SELF_LOCKOUT`), supaya tidak ada kondisi tanpa admin.

---

## Services (layanan)

Layanan adalah jenis antrian, misalnya *Pendaftaran* (prefix `A`), *Pembayaran* (prefix `B`).

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/services` | publik | Layanan aktif + `isOpenNow`. Admin bisa tambah `?includeInactive=true` |
| `POST` | `/services` | admin | Tambah layanan |
| `PATCH` | `/services/:id` | admin | Ubah sebagian field |
| `POST` | `/services/:id/reset-queue` | login (admin dan petugas) | Reset antrian layanan ini, lihat di bawah |

Field penting:

- `prefix`: 1–3 huruf A–Z. Huruf `O` dan `I` ditolak karena di layar TV mirip angka `0` dan `1`.
- `openAt` / `closeAt`: format `HH:mm` waktu lokal. Kosongkan keduanya kalau buka terus.
- `dailyQuota`: batas tiket per hari. `null` berarti tanpa batas.
- `formFields`: data tambahan yang diminta saat ambil tiket.

Contoh layanan restoran yang meminta jumlah orang:

```json
{
  "prefix": "R",
  "name": "Reservasi meja",
  "formFields": [
    { "key": "pax", "label": "Jumlah orang", "type": "number", "required": true }
  ]
}
```

Tipe field: `text`, `number`, `select` (wajib ada `options`).

### `POST /services/:id/reset-queue` 🔒

Mulai antrian baru untuk layanan ini di tengah hari, misalnya saat ganti shift. Nomor otomatis juga kembali ke 001 setiap tengah malam (zona waktu `TZ`) tanpa perlu reset.

- Kode tiket berikutnya mulai lagi dari `001` (misalnya `SP-001`). Kolom `number` tetap naik karena unik per layanan per hari; yang dimulai ulang hanya `code`.
- Tiket yang masih `waiting` ditutup menjadi `skipped` (event `ticket.skipped` untuk tiap tiket) dan tidak bisa dipanggil lagi (`POST /tickets/:id/call` membalas `409 TICKET_EXPIRED`).
- Ditolak dengan `409 QUEUE_BUSY` selama masih ada tiket layanan ini yang `called` atau `serving`, supaya tidak ada dua kode sama yang aktif bersamaan.
- Riwayat sebelum reset tidak ditampilkan lagi di `GET /display` (`recentCalls`, `recentDone`) dan di `GET /tickets?session=current`.
- Kuota harian (`dailyQuota`) tetap dihitung per hari, bukan per antrian.

Response: `{ "data": { "serviceId": 3, "closed": ["SP-005", "SP-006"] } }`. Setelah itu dikirim event `queue.reset` (realtime dan webhook) dengan payload `{ service, queueDate, afterNumber, nextCode, closedTickets, userId, resetAt }`, lihat [webhook.md](webhook.md#queuereset).

---

## Service points (titik layanan) 🔒

Titik layanan adalah tempat pelanggan dipanggil: loket, meja, bay bengkel, kursi barber, atau ruang praktik. Satu titik layanan bisa melayani beberapa layanan.

| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| `GET` | `/service-points` | login | Daftar beserta layanannya |
| `POST` | `/service-points` | admin | Tambah |
| `PATCH` | `/service-points/:id` | admin | Ubah. Kalau `serviceIds` dikirim, daftar layanan lama diganti seluruhnya |
| `POST` | `/service-points/:id/call-next` | login | Panggil tiket berikutnya |

```json
{ "name": "Meja 12", "type": "table", "capacity": 4, "serviceIds": [3] }
```

`type`: `counter`, `table`, `bay`, `chair`, `room`.

### `POST /service-points/:id/call-next`

Mengambil tiket `waiting` paling lama (hari ini) dari layanan-layanan milik titik layanan tersebut, lalu mengubahnya menjadi `called`.

- Kalau antrian kosong: `200` dengan `data: null`.
- Kalau titik layanan masih punya tiket `called`/`serving`: `409 TICKET_IN_PROGRESS`. Selesaikan atau lewati dulu.
- Aman dipanggil dari banyak loket bersamaan; satu tiket tidak akan dipanggil dua loket.

Event: `ticket.called`.

---

## Tickets (tiket)

### `POST /tickets`

Ambil nomor antrian.

```json
{
  "serviceId": 1,
  "customerName": "Siti",
  "customerPhone": "0812-3456-7890",
  "attributes": { "pax": 4 }
}
```

Aturan `source` (asal tiket):

| Login? | `source` yang boleh | Default |
|---|---|---|
| Tidak | `qr`, `kiosk` | `qr` |
| Ya | `staff`, `card`, `qr`, `kiosk`, `api` | `staff` |

- `card`: untuk kartu antrian fisik. Wajib kirim `number` sesuai nomor kartu. Nomor yang sudah dipakai hari ini ditolak `409 DUPLICATE`.
- `customerPhone` dinormalisasi ke format `62812...` supaya bisa langsung dipakai di `https://wa.me/<nomor>`.
- `attributes` divalidasi sesuai `formFields` layanan.

Response berisi tiket + `position` (urutan di antrian layanan tersebut) dan `publicId` untuk halaman lacak.

Error yang mungkin: `SERVICE_NOT_FOUND` (404), `SERVICE_CLOSED` (409), `QUOTA_EXCEEDED` (409).

Event: `ticket.created`.

### `GET /tickets` 🔒

Daftar tiket. Query opsional: `date` (`YYYY-MM-DD`, default hari ini), `status`, `serviceId`, `servicePointId`, `session` (`current` = hanya tiket sejak reset antrian terakhir layanannya), `limit` (default 100, maks 500).

### `GET /tickets/:id` 🔒

Detail satu tiket beserta layanan dan titik layanannya.

### `GET /tickets/track/:publicId`

Publik. Dipakai halaman di HP pelanggan setelah scan QR. Hanya mengembalikan kode, status, nama layanan, nama loket, dan posisi, tanpa nama atau nomor HP.

### Mengubah status 🔒

| Endpoint | Dari | Ke | Event |
|---|---|---|---|
| `POST /tickets/:id/call` | `waiting`/`skipped` | `called` (recallCount kembali 0). Body `{ "servicePointId": 1 }`. Untuk mendahulukan nomor tertentu atau memanggil lagi nomor yang dilewati. Loket harus kosong (`409 TICKET_IN_PROGRESS`) dan melayani layanan tiket (`422 SERVICE_NOT_SERVED`); hanya tiket hari ini (`409 TICKET_EXPIRED`) | `ticket.called` |
| `POST /tickets/:id/recall` | `called` | `called` (recallCount +1, maks 3; dua permintaan bersamaan dihitung sekali, keduanya dapat `200`) | `ticket.recalled` (sekali) |
| `POST /tickets/:id/serve` | `called` | `serving` | `ticket.serving` |
| `POST /tickets/:id/finish` | `serving` | `done` | `ticket.done` |
| `POST /tickets/:id/skip` | `called` | `skipped` | `ticket.skipped` |
| `POST /tickets/:id/transfer` | `called`/`serving` | `transferred` | `ticket.transferred` + `ticket.created` |

Status yang tidak sesuai menghasilkan `409 INVALID_STATUS`. Kalau tiket sudah diubah petugas lain di detik yang sama, hasilnya `409 TICKET_CHANGED`.

#### Transfer

```json
{ "serviceId": 2 }
```

Tiket lama ditutup (`transferred`) dan tiket baru dibuat di layanan tujuan dengan **kode yang sama**, jadi pelanggan tidak perlu mengingat nomor baru. Response berisi `from` (tiket lama) dan `to` (tiket baru).

---

## Display

### `GET /display`

Publik. Semua data yang dibutuhkan layar TV dalam satu request:

- `servicePoints`: setiap titik layanan beserta tiket yang sedang dipanggil/dilayani
- `services`: jumlah antrian `waiting` per layanan
- `recentCalls`: 6 panggilan terakhir
- `recentDone`: sampai 30 tiket yang terakhir selesai hari ini (`code`, `finishedAt`), terbaru di depan
- `businessName` dan `ttsTemplate` untuk teks suara panggilan

Layar TV sebaiknya memuat endpoint ini sekali, lalu mendengarkan event Socket.IO (lihat di bawah) untuk update berikutnya.

---

## Webhooks 🔒 admin

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/webhooks` | Daftar |
| `POST` | `/webhooks` | Daftarkan URL. `secret` dibuat otomatis |
| `PATCH` | `/webhooks/:id` | Ubah URL, event, atau nonaktifkan |
| `DELETE` | `/webhooks/:id` | Hapus |
| `POST` | `/webhooks/:id/test` | Kirim event `webhook.test` dan tunggu hasilnya |

Detail payload dan cara verifikasi ada di [webhook.md](webhook.md).

---

## Settings

| Method | Endpoint | Akses |
|---|---|---|
| `GET` | `/settings` | publik |
| `PUT` | `/settings` | admin, kirim hanya field yang ingin diubah |

Field: `businessName`, `logoUrl`, `ttsEngine` (`piper` atau `browser`), `ttsPiperVoice` (nama model Piper tanpa `.onnx`, `null` = model pertama), `ttsVoice` (kode bahasa suara browser), `ttsTemplate` (placeholder `{code}` dan `{servicePoint}`), `ttsNumberStyle` (`digits` = per angka, `A-012` dibaca "A nol satu dua", bawaan; `number` = sebagai bilangan, "A dua belas"), `printerWidth` (`58` atau `80`). Key di luar daftar ini ditolak.

---

## TTS (suara panggilan)

| Method | Endpoint | Akses |
|---|---|---|
| `GET` | `/tts/announcement?code=A-012&servicePoint=Loket%201` | publik, balasan `audio/wav` |
| `POST` | `/tts/preview` | admin, body `{ "engine": "clips", "template": "...", "code": "A-012", "servicePoint": "Loket 1", "numberStyle": "digits" }` (`numberStyle` opsional, default pengaturan tersimpan), balasan `audio/wav` |
| `GET` | `/tts/clips?numberStyle=digits` | admin, daftar klip yang dibutuhkan (`recorded`, `ready`); `numberStyle` opsional, default pengaturan tersimpan |
| `GET` | `/tts/clips/:name` | admin, file WAV satu klip |
| `PUT` | `/tts/clips/:name` | admin, body file WAV PCM 16-bit (`Content-Type: audio/wav`), maks 5 MB |
| `GET` | `/tts/voices` | admin, model suara Piper |

Endpoint publik tidak menerima teks bebas: kalimatnya disusun server dari `ttsTemplate`, kode tiket, dan nama loket yang terdaftar.

- **`ttsEngine: clips`** (default): klip rekaman di `VOICE_CLIPS_DIR` disambung. Nama klip = teks dalam huruf kecil dengan tanda hubung (`nomor-antrian`, `silakan-ke`, `a`, `nol`, `dua`, `loket-1`). Dengan `ttsNumberStyle: digits` nomor dibaca per angka (`012` = `nol` + `satu` + `dua`), jadi cukup klip `nol` sampai `sembilan`; dengan `number` dibaca sebagai bilangan (`12` = `dua` + `belas`), dan nama loket boleh berupa satu klip utuh atau kata per kata (`loket` + `satu`). Sunyi di awal dan akhir klip dipotong. Kalau ada klip yang kurang, kalimat diucapkan Piper.
- **`ttsEngine: piper`**: kalimat diucapkan [Piper](https://github.com/rhasspy/piper) di server dan disimpan di `PIPER_CACHE_DIR`.
- Kalau keduanya tidak bisa (atau `ttsEngine: browser`), balasannya `503 TTS_UNAVAILABLE` dan layar memakai suara browser.

---|---|---|
| `GET` | `/tts/announcement?code=A-012&servicePoint=Loket%201` | publik, balasan `audio/wav` |
| `GET` | `/tts/voices` | admin |
| `POST` | `/tts/preview` | admin, body `{ "text": "...", "voice": "id_ID-news_tts-medium" }`, balasan `audio/wav` |

Suara dibuat [Piper](https://github.com/rhasspy/piper) di komputer server. Endpoint publik tidak menerima teks bebas: kalimatnya disusun server dari `ttsTemplate`, kode tiket, dan nama loket yang terdaftar. Hasil disimpan di `PIPER_CACHE_DIR`, jadi kalimat yang sama tidak dibuat ulang. Kalau Piper atau model suara belum ada, balasannya `503 TTS_UNAVAILABLE` dan layar TV memakai suara browser.

---

## Realtime (Socket.IO)

Server memancarkan event dengan nama yang sama seperti webhook. Payload realtime **tidak berisi data pribadi** karena bisa didengar layar publik.

```js
import { io } from 'socket.io-client'

const socket = io('http://localhost:3000')
socket.on('ticket.called', ({ ticket }) => {
  console.log(`${ticket.code} ke ${ticket.servicePointName}`)
})
```

Isi `ticket` di realtime: `id`, `publicId`, `code`, `status`, `serviceId`, `serviceName`, `servicePointId`, `servicePointName`, `recallCount`.

Selain event tiket, ada `settings.updated` dengan payload `{ settings }` (isi sama dengan `GET /settings`) setiap kali admin menyimpan pengaturan. Layar TV, kiosk, dan halaman lacak memakainya supaya sumber suara, kalimat panggilan, nama, dan logo usaha langsung berlaku tanpa memuat ulang layar. Event ini tidak dikirim ke webhook. Setelah reset antrian ada `queue.reset` (payload sama dengan webhook, lihat [webhook.md](webhook.md#queuereset)); tiket yang ditutup tetap dikirim satu per satu sebagai `ticket.skipped`.

---

## Health check

`GET /health` → `{ "status": "ok" }`. Untuk monitoring atau cek dari script.
