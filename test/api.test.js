const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')

// Pakai file SQLite sementara (bukan :memory:) supaya perilaku transaksi sama seperti produksi.
const dbFile = path.join(os.tmpdir(), `kyu-test-${process.pid}.sqlite`)
process.env.DB_STORAGE = dbFile
process.env.ADMIN_USERNAME = 'admin'
process.env.ADMIN_PASSWORD = 'admin123'

// Piper palsu: menulis WAV kosong dan mencatat teks yang diminta, supaya tes tidak butuh model suara asli.
const ttsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kyu-tts-'))
const fakePiper = path.join(ttsDir, 'piper')
const piperLog = path.join(ttsDir, 'calls.log')
process.env.PIPER_BIN = fakePiper
process.env.PIPER_VOICES_DIR = path.join(ttsDir, 'voices')
process.env.PIPER_CACHE_DIR = path.join(ttsDir, 'cache')
process.env.VOICE_CLIPS_DIR = path.join(ttsDir, 'clips')

const request = require('supertest')
const app = require('../src/app')
const { prepareDatabase, sequelize, TicketEvent, User } = require('../src/models')
const { sign } = require('../src/services/webhook')

let adminToken
let operatorToken
let registrationId
let paymentId
let counterId

const asAdmin = (req) => req.set('Authorization', `Bearer ${adminToken}`)
const asOperator = (req) => req.set('Authorization', `Bearer ${operatorToken}`)

before(async () => {
  await prepareDatabase()
  await User.ensureAdmin({ username: 'admin', password: 'admin123' })
  const login = await request(app).post('/api/v1/auth/login').send({ username: 'admin', password: 'admin123' })
  adminToken = login.body.token
})

after(async () => {
  fs.rmSync(ttsDir, { recursive: true, force: true })
  await sequelize.close()
  for (const suffix of ['', '-wal', '-shm']) fs.rmSync(dbFile + suffix, { force: true })
})

test('login gagal dengan password salah', async () => {
  const res = await request(app).post('/api/v1/auth/login').send({ username: 'admin', password: 'salah' })
  assert.equal(res.status, 401)
})

test('admin membuat layanan, titik layanan, dan petugas', async () => {
  const registration = await asAdmin(request(app).post('/api/v1/services')).send({ prefix: 'a', name: 'Pendaftaran' })
  assert.equal(registration.status, 201)
  assert.equal(registration.body.data.prefix, 'A')
  registrationId = registration.body.data.id

  const payment = await asAdmin(request(app).post('/api/v1/services')).send({ prefix: 'B', name: 'Pembayaran' })
  paymentId = payment.body.data.id

  const counter = await asAdmin(request(app).post('/api/v1/service-points')).send({
    name: 'Loket 1',
    serviceIds: [registrationId],
  })
  assert.equal(counter.status, 201)
  assert.equal(counter.body.data.services.length, 1)
  counterId = counter.body.data.id

  await asAdmin(request(app).post('/api/v1/users')).send({ name: 'Budi', username: 'budi', password: 'rahasia1' })
  const login = await request(app).post('/api/v1/auth/login').send({ username: 'budi', password: 'rahasia1' })
  operatorToken = login.body.token
  assert.ok(operatorToken)
})

test('prefix dengan huruf O ditolak', async () => {
  const res = await asAdmin(request(app).post('/api/v1/services')).send({ prefix: 'O', name: 'Salah' })
  assert.equal(res.status, 400)
})

test('operator tidak boleh membuat layanan', async () => {
  const res = await asOperator(request(app).post('/api/v1/services')).send({ prefix: 'C', name: 'Coba' })
  assert.equal(res.status, 403)
})

test('ambil tiket dari QR tanpa login, nomor HP dinormalisasi', async () => {
  const res = await request(app)
    .post('/api/v1/tickets')
    .send({ serviceId: registrationId, customerName: 'Siti', customerPhone: '0812-3456 7890' })
  assert.equal(res.status, 201)
  assert.equal(res.body.data.code, 'A-001')
  assert.equal(res.body.data.source, 'qr')
  assert.equal(res.body.data.customerPhone, '6281234567890')
  assert.equal(res.body.data.position, 1)

  const track = await request(app).get(`/api/v1/tickets/track/${res.body.data.publicId}`)
  assert.equal(track.body.data.code, 'A-001')
  assert.equal(track.body.data.customerPhone, undefined)
})

test('sumber "staff" tanpa login ditolak', async () => {
  const res = await request(app).post('/api/v1/tickets').send({ serviceId: registrationId, source: 'staff' })
  assert.equal(res.status, 401)
})

test('20 tiket bersamaan tidak menghasilkan nomor dobel', async () => {
  const responses = await Promise.all(
    Array.from({ length: 20 }, () => request(app).post('/api/v1/tickets').send({ serviceId: registrationId })),
  )
  assert.ok(responses.every((res) => res.status === 201))
  const codes = new Set(responses.map((res) => res.body.data.code))
  assert.equal(codes.size, 20)
  assert.ok(codes.has('A-021'))
})

test('alur panggil, panggil ulang, layani, selesai', async () => {
  const called = await asOperator(request(app).post(`/api/v1/service-points/${counterId}/call-next`))
  assert.equal(called.status, 200)
  assert.equal(called.body.data.code, 'A-001')
  assert.equal(called.body.data.status, 'called')
  const ticketId = called.body.data.id

  const busy = await asOperator(request(app).post(`/api/v1/service-points/${counterId}/call-next`))
  assert.equal(busy.status, 409)

  // Dua panggil ulang bersamaan dihitung sekali dan hanya menghasilkan satu event.
  const recalls = await Promise.all(
    [1, 2].map(() => asOperator(request(app).post(`/api/v1/tickets/${ticketId}/recall`))),
  )
  assert.deepEqual(recalls.map((res) => [res.status, res.body.data.recallCount]), [[200, 1], [200, 1]])
  assert.equal(await TicketEvent.count({ where: { ticketId, type: 'ticket.recalled' } }), 1)

  const finishTooEarly = await asOperator(request(app).post(`/api/v1/tickets/${ticketId}/finish`))
  assert.equal(finishTooEarly.status, 409)

  const serving = await asOperator(request(app).post(`/api/v1/tickets/${ticketId}/serve`))
  assert.equal(serving.body.data.status, 'serving')

  const done = await asOperator(request(app).post(`/api/v1/tickets/${ticketId}/finish`))
  assert.equal(done.body.data.status, 'done')
})

test('transfer tiket ke layanan lain memakai kode yang sama', async () => {
  const called = await asOperator(request(app).post(`/api/v1/service-points/${counterId}/call-next`))
  const res = await asOperator(request(app).post(`/api/v1/tickets/${called.body.data.id}/transfer`)).send({
    serviceId: paymentId,
  })
  assert.equal(res.status, 200)
  assert.equal(res.body.data.from.status, 'transferred')
  assert.equal(res.body.data.to.status, 'waiting')
  assert.equal(res.body.data.to.code, called.body.data.code)
  assert.equal(res.body.data.to.serviceId, paymentId)
})

test('layar display menampilkan jumlah antrian per layanan', async () => {
  const res = await request(app).get('/api/v1/display')
  assert.equal(res.status, 200)
  const registration = res.body.data.services.find((service) => service.prefix === 'A')
  assert.equal(registration.waiting, 19)
  assert.ok(res.body.data.recentCalls.length > 0)
  assert.deepEqual(res.body.data.recentDone.map((ticket) => ticket.code), ['A-001'])
})

test('petugas mendahulukan nomor tertentu dan memanggil lagi nomor yang dilewati', async () => {
  const list = await asOperator(request(app).get('/api/v1/tickets').query({ status: 'waiting', limit: 500 }))
  const waitingA = list.body.data.filter((ticket) => ticket.serviceId === registrationId)
  const waitingB = list.body.data.find((ticket) => ticket.serviceId === paymentId)
  const target = waitingA[waitingA.length - 1]
  const callAt = (ticketId, body = { servicePointId: counterId }) =>
    asOperator(request(app).post(`/api/v1/tickets/${ticketId}/call`)).send(body)

  const jumped = await callAt(target.id)
  assert.equal(jumped.status, 200)
  assert.equal(jumped.body.data.status, 'called')
  assert.equal(jumped.body.data.servicePointId, counterId)
  assert.equal((await callAt(waitingA[0].id)).body.error.code, 'TICKET_IN_PROGRESS')

  await asOperator(request(app).post(`/api/v1/tickets/${target.id}/recall`))
  await asOperator(request(app).post(`/api/v1/tickets/${target.id}/skip`))
  const again = await callAt(target.id)
  assert.equal(again.status, 200)
  assert.equal(again.body.data.status, 'called')
  assert.equal(again.body.data.recallCount, 0, 'panggilan baru, jatah panggil ulang kembali penuh')
  assert.equal(again.body.data.finishedAt, null)

  await asOperator(request(app).post(`/api/v1/tickets/${target.id}/serve`))
  await asOperator(request(app).post(`/api/v1/tickets/${target.id}/finish`))
  assert.equal((await callAt(target.id)).body.error.code, 'INVALID_STATUS')
  assert.equal((await callAt(waitingB.id)).body.error.code, 'SERVICE_NOT_SERVED')
  assert.equal((await callAt(waitingA[0].id, {})).status, 400)
})

test('webhook test mengirim payload dengan signature yang valid', async () => {
  let resolveReceived
  const received = new Promise((resolve) => (resolveReceived = resolve))
  const server = http.createServer((req, res) => {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => {
      res.end('ok')
      resolveReceived({ headers: req.headers, body })
    })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))

  try {
    const url = `http://127.0.0.1:${server.address().port}/hook`
    const created = await asAdmin(request(app).post('/api/v1/webhooks')).send({ url, events: ['ticket.done'] })
    assert.equal(created.status, 201)

    const result = await asAdmin(request(app).post(`/api/v1/webhooks/${created.body.data.id}/test`))
    assert.equal(result.body.data.statusCode, 200)

    const { headers, body } = await received
    assert.equal(headers['x-kyu-event'], 'webhook.test')
    assert.equal(headers['x-kyu-signature'], `sha256=${sign(created.body.data.secret, body)}`)
  } finally {
    server.close()
  }
})

test('pengaturan bisa diubah admin dan dibaca publik', async () => {
  const updated = await asAdmin(request(app).put('/api/v1/settings')).send({ businessName: 'Klinik Sehat' })
  assert.equal(updated.body.data.businessName, 'Klinik Sehat')

  const unknownKey = await asAdmin(request(app).put('/api/v1/settings')).send({ warna: 'merah' })
  assert.equal(unknownKey.status, 400)

  const publicRead = await request(app).get('/api/v1/settings')
  assert.equal(publicRead.body.data.businessName, 'Klinik Sehat')
})

test('suara panggilan dibuat Piper sekali lalu diambil dari cache', async () => {
  const noVoice = await request(app).get('/api/v1/tts/announcement').query({ code: 'A-012', servicePoint: 'Loket 1' })
  assert.equal(noVoice.status, 503)
  assert.equal(noVoice.body.error.code, 'TTS_UNAVAILABLE')

  fs.mkdirSync(process.env.PIPER_VOICES_DIR)
  fs.writeFileSync(path.join(process.env.PIPER_VOICES_DIR, 'id_ID-news_tts-medium.onnx'), '')
  fs.writeFileSync(
    path.join(process.env.PIPER_VOICES_DIR, 'id_ID-news_tts-medium.onnx.json'),
    JSON.stringify({ dataset: 'news_tts', language: { code: 'id_ID' }, audio: { quality: 'medium' } }),
  )
  fs.writeFileSync(
    fakePiper,
    [
      '#!/usr/bin/env node',
      "const fs = require('fs')",
      "const out = process.argv[process.argv.indexOf('--output_file') + 1]",
      "let text = ''",
      "process.stdin.on('data', (chunk) => { text += chunk })",
      "process.stdin.on('end', () => {",
      `  fs.appendFileSync(${JSON.stringify(piperLog)}, text)`,
      "  fs.writeFileSync(out, Buffer.from('RIFF0000WAVEfmt '))",
      '})',
    ].join('\n'),
    { mode: 0o755 },
  )

  const voices = await asAdmin(request(app).get('/api/v1/tts/voices'))
  assert.deepEqual(voices.body.data, [{ id: 'id_ID-news_tts-medium', name: 'news_tts', language: 'id_ID', quality: 'medium' }])

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const res = await request(app).get('/api/v1/tts/announcement').query({ code: 'A-012', servicePoint: 'Loket 1' })
    assert.equal(res.status, 200)
    assert.equal(res.headers['content-type'], 'audio/wav')
  }
  // Bawaan dibaca per angka, sama seperti tulisan di layar: SB-001 tidak terdengar seperti loket "SB 1".
  assert.equal(fs.readFileSync(piperLog, 'utf8'), 'Nomor antrian A nol satu dua, silakan ke Loket 1\n')

  const unknownPoint = await request(app).get('/api/v1/tts/announcement').query({ code: 'A-012', servicePoint: 'Ruang Rahasia' })
  assert.equal(unknownPoint.status, 404)
  const badCode = await request(app).get('/api/v1/tts/announcement').query({ code: 'halo semua', servicePoint: 'Loket 1' })
  assert.equal(badCode.status, 400)

  const sample = { engine: 'piper', template: 'Tes {code} ke {servicePoint}', code: 'A-001', servicePoint: 'Loket 1' }
  const preview = await asAdmin(request(app).post('/api/v1/tts/preview')).send(sample)
  assert.equal(preview.status, 200)
  const previewAnonymous = await request(app).post('/api/v1/tts/preview').send(sample)
  assert.equal(previewAnonymous.status, 401)

  const beforeNumber = fs.readFileSync(piperLog, 'utf8')
  const asNumber = await asAdmin(request(app).post('/api/v1/tts/preview')).send({ ...sample, numberStyle: 'number' })
  assert.equal(asNumber.status, 200)
  assert.equal(fs.readFileSync(piperLog, 'utf8').slice(beforeNumber.length), 'Tes A satu ke Loket 1\n')
  const badStyle = await asAdmin(request(app).post('/api/v1/tts/preview')).send({ ...sample, numberStyle: 'romawi' })
  assert.equal(badStyle.status, 400)
})

// WAV PCM 16-bit mono berisi nada, dengan sunyi di kedua ujung untuk menguji pemotongan.
function toneWav(ms, sampleRate = 16000) {
  const frames = Math.round((sampleRate * ms) / 1000)
  const pad = Math.round(sampleRate * 0.2)
  const data = Buffer.alloc((frames + pad * 2) * 2)
  for (let i = 0; i < frames; i += 1) data.writeInt16LE(Math.round(8000 * Math.sin(i / 3)), (pad + i) * 2)
  const header = Buffer.alloc(44)
  header.write('RIFF', 0, 'ascii')
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVEfmt ', 8, 'ascii')
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(sampleRate * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36, 'ascii')
  header.writeUInt32LE(data.length, 40)
  return Buffer.concat([header, data])
}

test('suara panggilan disambung dari klip rekaman, Piper hanya cadangan', async () => {
  const before = await asAdmin(request(app).get('/api/v1/tts/clips'))
  assert.equal(before.status, 200)
  const names = before.body.data.map((clip) => clip.name)
  for (const name of ['nomor-antrian', 'silakan-ke', 'a', 'b', 'nol', 'dua', 'sembilan', 'loket-1']) assert.ok(names.includes(name), name)
  assert.ok(before.body.data.every((clip) => !clip.ready))

  const upload = (name, body) =>
    asAdmin(request(app).put(`/api/v1/tts/clips/${name}`)).set('Content-Type', 'audio/wav').send(body)
  assert.equal((await upload('bukan-wav', Buffer.from('halo'))).status, 400)
  assert.equal((await upload('Nama Salah', toneWav(100))).status, 400)
  for (const name of ['nomor-antrian', 'silakan-ke', 'a', 'nol', 'dua', 'loket', 'satu']) {
    assert.equal((await upload(name, toneWav(300))).status, 204, name)
  }

  const after = await asAdmin(request(app).get('/api/v1/tts/clips'))
  const loket = after.body.data.find((clip) => clip.name === 'loket-1')
  assert.equal(loket.recorded, false)
  assert.equal(loket.ready, true, 'loket-1 bisa disusun dari "loket" + "satu"')

  const piperCalls = fs.readFileSync(piperLog, 'utf8')
  const res = await request(app)
    .get('/api/v1/tts/announcement')
    .query({ code: 'A-012', servicePoint: 'Loket 1' })
    .buffer(true)
    .parse((response, done) => {
      const chunks = []
      response.on('data', (chunk) => chunks.push(chunk))
      response.on('end', () => done(null, Buffer.concat(chunks)))
    })
  assert.equal(res.status, 200)
  // 8 klip x 300 ms (sunyi 200 ms di tiap ujung dipotong) ditambah jeda: jauh di bawah 8 x 700 ms.
  const seconds = (res.body.length - 44) / 2 / 16000
  assert.ok(seconds > 2.4 && seconds < 4.5, `durasi ${seconds}`)
  assert.equal(fs.readFileSync(piperLog, 'utf8'), piperCalls, 'Piper tidak dipanggil')

  const missing = await asAdmin(request(app).post('/api/v1/tts/preview')).send({
    engine: 'clips',
    template: 'Nomor antrian {code}, silakan ke {servicePoint}',
    code: 'B-003',
    servicePoint: 'Loket 1',
  })
  assert.equal(missing.status, 422)
  assert.ok(missing.body.error.message.includes('b, tiga'), missing.body.error.message)
})

test('reset antrian: kode mulai lagi dari 001, sisa antrian lama ditutup', async () => {
  const take = () => request(app).post('/api/v1/tickets').send({ serviceId: registrationId })
  const resetQueue = () => asOperator(request(app).post(`/api/v1/services/${registrationId}/reset-queue`))
  const old = (await take()).body.data
  assert.notEqual(old.code, 'A-001')

  const called = await asOperator(request(app).post(`/api/v1/service-points/${counterId}/call-next`))
  const busy = await resetQueue()
  assert.equal(busy.status, 409)
  assert.equal(busy.body.error.code, 'QUEUE_BUSY')
  await asOperator(request(app).post(`/api/v1/tickets/${called.body.data.id}/skip`))

  assert.equal((await request(app).post(`/api/v1/services/${registrationId}/reset-queue`)).status, 401)

  let resolveReceived
  const received = new Promise((resolve) => (resolveReceived = resolve))
  const server = http.createServer((req, res) => {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => {
      res.end('ok')
      resolveReceived({ headers: req.headers, body: JSON.parse(body) })
    })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const url = `http://127.0.0.1:${server.address().port}/hook`
  const hook = await asAdmin(request(app).post('/api/v1/webhooks')).send({ url, events: ['queue.reset'] })
  assert.equal(hook.status, 201)

  try {
    const reset = await resetQueue()
    assert.equal(reset.status, 200)
    assert.ok(reset.body.data.closed.includes(old.code))

    const { headers, body } = await received
    assert.equal(headers['x-kyu-event'], 'queue.reset')
    assert.equal(body.data.service.id, registrationId)
    assert.equal(body.data.nextCode, 'A-001')
    assert.ok(body.data.closedTickets.some((ticket) => ticket.id === old.id && ticket.code === old.code))
  } finally {
    server.close()
    await asAdmin(request(app).delete(`/api/v1/webhooks/${hook.body.data.id}`))
  }

  const fresh = (await take()).body.data
  assert.equal(fresh.code, 'A-001')
  assert.equal((await take()).body.data.code, 'A-002')

  const skipped = await asOperator(request(app).get('/api/v1/tickets').query({ status: 'skipped', session: 'current' }))
  assert.deepEqual(skipped.body.data.filter((ticket) => ticket.serviceId === registrationId), [])
  const oldCall = await asOperator(request(app).post(`/api/v1/tickets/${old.id}/call`)).send({ servicePointId: counterId })
  assert.equal(oldCall.body.error.code, 'TICKET_EXPIRED')

  const display = (await request(app).get('/api/v1/display')).body.data
  assert.equal(display.services.find((service) => service.id === registrationId).waiting, 2)
  assert.ok(display.recentCalls.every((item) => !item.code.startsWith('A-')), 'riwayat sebelum reset disembunyikan')
  assert.ok(display.recentDone.every((item) => !item.code.startsWith('A-')))

  const next = await asOperator(request(app).post(`/api/v1/service-points/${counterId}/call-next`))
  assert.equal(next.body.data.code, 'A-001')
})

test('halaman tampilan disajikan, path API yang salah tetap JSON 404', async () => {
  const built = fs.existsSync(path.join(__dirname, '../web/dist/tv.html'))
  for (const url of ['/tv', '/kiosk', '/ambil', '/lacak/abc123', '/login', '/petugas', '/admin/layanan']) {
    const res = await request(app).get(url)
    assert.equal(res.status, built ? 200 : 503, url)
    assert.equal(res.headers['cache-control'], 'no-cache')
  }

  const root = await request(app).get('/')
  assert.equal(root.status, 302)
  assert.equal(root.headers.location, '/login')

  for (const url of ['/api/v1/tidak-ada', '/api/tidak-ada', '/halaman-tidak-ada']) {
    const res = await request(app).get(url)
    assert.equal(res.status, 404, url)
    assert.equal(res.body.error.code, 'NOT_FOUND')
  }
})
