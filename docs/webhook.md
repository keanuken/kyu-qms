# Webhook

Webhook dipakai untuk memberi tahu sistem lain (POS, SIMRS, bot WhatsApp, Google Sheets lewat Apps Script, dsb.) setiap kali ada perubahan tiket atau antrian direset di Kyu.

## Mendaftarkan webhook

```bash
curl -X POST http://localhost:3000/api/v1/webhooks \
  -H "Authorization: Bearer <token-admin>" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://contoh.com/kyu-webhook","events":["ticket.called","ticket.done"]}'
```

Simpan nilai `secret` dari response. Secret ini dipakai untuk memastikan request benar-benar dari Kyu.

`events` boleh diisi `["*"]` untuk menerima semua event.

## Daftar event

| Event | Kapan dikirim |
|---|---|
| `ticket.created` | Tiket baru dibuat (termasuk tiket baru hasil transfer) |
| `ticket.called` | Tiket dipanggil ke titik layanan, termasuk nomor yang didahulukan petugas atau dipanggil lagi setelah dilewati |
| `ticket.recalled` | Tiket dipanggil ulang |
| `ticket.serving` | Pelanggan datang dan mulai dilayani |
| `ticket.done` | Pelayanan selesai |
| `ticket.skipped` | Pelanggan tidak datang, tiket dilewati. Juga dikirim untuk tiap tiket menunggu yang ditutup saat antrian layanan direset |
| `ticket.transferred` | Tiket dipindah ke layanan lain (tiket lama) |
| `queue.reset` | Antrian satu layanan direset oleh petugas atau admin (misalnya ganti shift), kode berikutnya mulai lagi dari 001. Payload berbeda, lihat [di bawah](#queuereset) |
| `webhook.test` | Hanya dari `POST /webhooks/:id/test` |

## Request yang dikirim Kyu

```
POST <url Anda>
Content-Type: application/json
User-Agent: Kyu-Webhook/1
X-Kyu-Event: ticket.called
X-Kyu-Delivery: 0b6f8c3e-6a0e-4c1e-9d55-2f0f1a7a9c11
X-Kyu-Signature: sha256=5d41402abc4b2a76b9719d911017c592...
```

Body:

```json
{
  "id": "0b6f8c3e-6a0e-4c1e-9d55-2f0f1a7a9c11",
  "event": "ticket.called",
  "createdAt": "2026-12-10T02:15:00.000Z",
  "data": {
    "ticket": {
      "id": 12,
      "publicId": "4c7c9a3e-...",
      "serviceId": 1,
      "queueDate": "2026-12-10",
      "number": 12,
      "code": "A-012",
      "status": "called",
      "source": "qr",
      "customerName": "Siti",
      "customerPhone": "6281234567890",
      "attributes": {},
      "servicePointId": 2,
      "servedBy": 3,
      "transferredFromId": null,
      "recallCount": 0,
      "calledAt": "2026-12-10T02:15:00.000Z",
      "servingAt": null,
      "finishedAt": null,
      "createdAt": "2026-12-10T02:01:12.000Z",
      "updatedAt": "2026-12-10T02:15:00.000Z",
      "service": { "id": 1, "prefix": "A", "name": "Pendaftaran" },
      "servicePoint": { "id": 2, "name": "Loket 2", "type": "counter" }
    }
  }
}
```

Body di atas berlaku untuk semua event `ticket.*`: `data.ticket` berisi tiket lengkap.

Berbeda dengan event realtime (Socket.IO), payload webhook `ticket.*` **berisi data pribadi** (nama dan nomor HP). Pastikan URL webhook memakai HTTPS di produksi.

### `queue.reset`

Dikirim sekali setelah antrian sebuah layanan direset (`POST /services/:id/reset-queue`). Sebelum event ini, setiap tiket yang masih menunggu sudah dikirim sebagai `ticket.skipped`, jadi penerima yang hanya peduli tiket tidak perlu mendengarkan `queue.reset`.

```json
{
  "id": "8d0e5b7a-3f2c-4d8e-a1b9-6c4f2e7d9a10",
  "event": "queue.reset",
  "createdAt": "2026-12-10T04:00:02.000Z",
  "data": {
    "service": { "id": 3, "prefix": "SP", "name": "Poli Saraf" },
    "queueDate": "2026-12-10",
    "afterNumber": 14,
    "nextCode": "SP-001",
    "closedTickets": [
      { "id": 120, "publicId": "4c7c9a3e-...", "code": "SP-013" },
      { "id": 121, "publicId": "9e1b2f0d-...", "code": "SP-014" }
    ],
    "userId": 3,
    "resetAt": "2026-12-10T04:00:01.000Z"
  }
}
```

- `afterNumber`: nilai `number` terakhir sebelum reset. Tiket berikutnya memakai `number` = `afterNumber + 1` dengan kode `nextCode`.
- `closedTickets`: tiket `waiting` yang ditutup menjadi `skipped`. Kosong kalau tidak ada yang menunggu.
- `userId`: petugas atau admin yang mereset.

**Kode bisa terulang dalam satu hari.** Setelah reset, `SP-001` dipakai lagi untuk pelanggan yang berbeda. Simpan dan cocokkan tiket memakai `data.ticket.id` atau `publicId`, jangan memakai `code`.

## Verifikasi signature

`X-Kyu-Signature` adalah HMAC SHA-256 dari **raw body** (string JSON persis seperti yang diterima, sebelum di-parse) dengan kunci `secret`.

Langkah:

1. Ambil raw body.
2. Hitung `HMAC_SHA256(secret, rawBody)` dalam hex.
3. Bandingkan dengan nilai setelah `sha256=` memakai perbandingan *timing-safe*.
4. Tolak request (401) kalau tidak cocok.

### Node.js (Express)

```js
const crypto = require('node:crypto')
const express = require('express')

const app = express()
const KYU_SECRET = process.env.KYU_WEBHOOK_SECRET

// Wajib pakai raw body. Kalau di-parse dulu lalu di-stringify ulang, signature bisa tidak cocok.
app.post('/kyu-webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const expected = 'sha256=' + crypto.createHmac('sha256', KYU_SECRET).update(req.body).digest('hex')
  const received = req.get('X-Kyu-Signature') ?? ''

  const isValid =
    expected.length === received.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))
  if (!isValid) return res.status(401).end()

  const payload = JSON.parse(req.body)
  if (payload.event === 'ticket.called') {
    console.log(`Panggil ${payload.data.ticket.code} ke ${payload.data.ticket.servicePoint.name}`)
  }

  res.status(200).end()
})
```

### PHP (Laravel / native)

```php
<?php
$secret = getenv('KYU_WEBHOOK_SECRET');
$rawBody = file_get_contents('php://input');
$expected = 'sha256=' . hash_hmac('sha256', $rawBody, $secret);
$received = $_SERVER['HTTP_X_KYU_SIGNATURE'] ?? '';

if (!hash_equals($expected, $received)) {
    http_response_code(401);
    exit;
}

$payload = json_decode($rawBody, true);
if ($payload['event'] === 'ticket.done') {
    // contoh: tandai pasien selesai di sistem Anda
}

http_response_code(200);
```

Di Laravel, ambil raw body dengan `$request->getContent()`.

### Python (Flask)

```python
import hashlib, hmac, os
from flask import Flask, request, abort

app = Flask(__name__)
SECRET = os.environ["KYU_WEBHOOK_SECRET"].encode()

@app.post("/kyu-webhook")
def kyu_webhook():
    raw_body = request.get_data()
    expected = "sha256=" + hmac.new(SECRET, raw_body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, request.headers.get("X-Kyu-Signature", "")):
        abort(401)

    payload = request.get_json()
    if payload["event"].startswith("ticket."):
        print(payload["event"], payload["data"]["ticket"]["code"])
    return "", 200
```

## Pengiriman ulang (retry)

- Response `2xx` dianggap berhasil.
- Selain itu (status lain, timeout 5 detik, atau koneksi gagal), Kyu mencoba lagi setelah **2 detik** lalu **10 detik**. Total maksimal 3 percobaan.
- Hasil percobaan terakhir disimpan di `lastStatusCode`, `lastError`, dan `lastDeliveredAt` (lihat `GET /webhooks`).
- Webhook dikirim di latar belakang, jadi webhook yang lambat tidak memperlambat petugas saat memanggil antrian.

## Saran untuk penerima

- **Balas secepatnya** dengan `200`. Kalau prosesnya berat, simpan dulu payload-nya lalu proses di belakang (queue/job).
- **Idempoten.** Karena ada retry, event yang sama bisa diterima lebih dari sekali. Pakai `X-Kyu-Delivery` (sama dengan `id` di body) untuk mengabaikan duplikat.
- **Pakai `id`/`publicId` tiket sebagai kunci**, bukan `code`, karena kode bisa dipakai lagi setelah reset antrian.
- **Jangan andalkan urutan.** Event bisa datang tidak berurutan kalau ada retry. Gunakan `data.ticket.status` dan `updatedAt` sebagai kondisi terbaru.
- **Uji dulu** dengan `POST /webhooks/:id/test` sebelum dipakai di produksi.

## Contoh pemakaian

- **Kirim WhatsApp saat giliran hampir tiba:** dengarkan `ticket.called`, cari tiket `waiting` di urutan ke-3 lewat `GET /tickets?status=waiting&serviceId=...`, lalu kirim pesan ke `customerPhone`.
- **Sinkron ke POS:** dengarkan `ticket.done` untuk membuka transaksi kasir otomatis atas nama pelanggan tersebut.
- **Rekap per shift:** dengarkan `queue.reset` untuk menutup rekap shift lama (jumlah dilayani, jumlah `closedTickets` yang tidak datang) dan membuka rekap shift baru.
- **Laporan di Google Sheets:** arahkan webhook ke Google Apps Script `doPost`, lalu tulis setiap `ticket.done` sebagai baris baru.
