const path = require('node:path')
const { AppError } = require('../errors')
const { ServicePoint, Setting } = require('../models')
const tts = require('../services/tts')
const validators = require('../validators')

async function voices(_req, res) {
  res.json({ data: await tts.listVoices() })
}

async function sendSpeech(res, text, voice) {
  let file
  try {
    file = await tts.synthesize(text, voice)
  } catch (error) {
    const message =
      error.code === 'ENOENT'
        ? 'Program Piper tidak ditemukan. Atur PIPER_BIN di file .env.'
        : 'Piper gagal membuat suara. Lihat log server.'
    if (error.code !== 'ENOENT') console.error(error)
    throw new AppError(503, message, 'TTS_UNAVAILABLE')
  }
  if (!file) throw new AppError(503, 'Belum ada model suara Piper di folder suara.', 'TTS_UNAVAILABLE')
  res.set('Cache-Control', 'public, max-age=86400')
  res.type('audio/wav').sendFile(path.resolve(file))
}

// Kalimat dibuat di server dari pengaturan dan nama loket yang memang ada,
// supaya endpoint publik ini tidak bisa dipakai membacakan teks sembarang.
async function announcement(req, res) {
  const { code, servicePoint } = validators.announcementQuery.parse(req.query)
  const [settings, point] = await Promise.all([Setting.getAll(), ServicePoint.findOne({ where: { name: servicePoint } })])
  if (!point) throw new AppError(404, 'Loket tidak ditemukan', 'NOT_FOUND')
  await sendSpeech(res, Setting.announcementText(settings.ttsTemplate, code, point.name), settings.ttsPiperVoice)
}

async function preview(req, res) {
  const settings = await Setting.getAll()
  await sendSpeech(res, req.body.text, req.body.voice ?? settings.ttsPiperVoice)
}

module.exports = { voices, announcement, preview }
