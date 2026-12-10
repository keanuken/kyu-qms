const path = require('node:path')
const { AppError } = require('../errors')
const { Service, ServicePoint, Setting } = require('../models')
const { NUMBER_STYLES, clipName } = require('../models/setting')
const tts = require('../services/tts')
const voiceClips = require('../services/voiceClips')
const validators = require('../validators')

const UNAVAILABLE = 'TTS_UNAVAILABLE'

function sendAudio(res, audio) {
  res.set('Cache-Control', 'no-cache')
  res.type('audio/wav').send(audio)
}

async function piperFile(text, voice) {
  let file
  try {
    file = await tts.synthesize(text, voice)
  } catch (error) {
    if (error.code === 'ENOENT') throw new AppError(503, 'Program Piper tidak ditemukan. Atur PIPER_BIN di file .env.', UNAVAILABLE)
    console.error(error)
    throw new AppError(503, 'Piper gagal membuat suara. Lihat log server.', UNAVAILABLE)
  }
  if (!file) throw new AppError(503, 'Belum ada model suara Piper di folder suara.', UNAVAILABLE)
  return path.resolve(file)
}

// Urutan: rekaman (kalau dipilih dan lengkap), lalu Piper. Kalau keduanya tidak bisa,
// balas 503 dan layar memakai suara browser.
async function speak(res, { engine, template, code, servicePointName, voice, numberStyle }) {
  if (engine === 'browser') throw new AppError(503, 'Sumber suara diatur ke suara browser.', UNAVAILABLE)
  if (engine === 'clips') {
    const result = await voiceClips.compose(Setting.announcementPhrases(template, code, servicePointName, numberStyle))
    if (result.audio) return sendAudio(res, result.audio)
  }
  const file = await piperFile(Setting.announcementText(template, code, servicePointName, numberStyle), voice)
  res.set('Cache-Control', 'no-cache')
  res.type('audio/wav').sendFile(file)
}

// Kalimat disusun server dari pengaturan dan nama loket yang memang ada,
// supaya endpoint publik ini tidak bisa dipakai membacakan teks sembarang.
async function announcement(req, res) {
  const { code, servicePoint } = validators.announcementQuery.parse(req.query)
  const [settings, point] = await Promise.all([Setting.getAll(), ServicePoint.findOne({ where: { name: servicePoint } })])
  if (!point) throw new AppError(404, 'Loket tidak ditemukan', 'NOT_FOUND')
  await speak(res, {
    engine: settings.ttsEngine,
    template: settings.ttsTemplate,
    code,
    servicePointName: point.name,
    voice: settings.ttsPiperVoice,
    numberStyle: settings.ttsNumberStyle,
  })
}

// Coba suara dari halaman Pengaturan dengan isian yang belum disimpan. Untuk rekaman,
// klip yang kurang dilaporkan, bukan diam-diam diganti Piper.
async function preview(req, res) {
  const { engine, template, code, servicePoint, voice, numberStyle } = req.body
  if (engine === 'clips') {
    const result = await voiceClips.compose(Setting.announcementPhrases(template, code, servicePoint, numberStyle))
    if (!result.audio) {
      throw new AppError(422, `Klip belum lengkap: ${result.missing.join(', ')}`, 'CLIPS_MISSING')
    }
    return sendAudio(res, result.audio)
  }
  await speak(res, { engine, template, code, servicePointName: servicePoint, voice, numberStyle })
}

async function voices(_req, res) {
  res.json({ data: await tts.listVoices() })
}

async function clips(req, res) {
  const settings = await Setting.getAll()
  const template = typeof req.query.template === 'string' && req.query.template.trim() ? req.query.template : settings.ttsTemplate
  const numberStyle = NUMBER_STYLES.includes(req.query.numberStyle) ? req.query.numberStyle : settings.ttsNumberStyle
  const [services, points] = await Promise.all([
    Service.findAll({ where: { isActive: true }, attributes: ['prefix'] }),
    ServicePoint.findAll({ where: { isActive: true }, attributes: ['name'], order: [['id', 'ASC']] }),
  ])
  const required = Setting.requiredClips({
    template,
    prefixes: services.map((service) => service.prefix),
    servicePointNames: points.map((point) => point.name),
    numberStyle,
  })
  const found = await voiceClips.existing(required.flatMap((clip) => clip.alternatives.flat()))
  res.json({
    data: required.map(({ alternatives, ...clip }) => ({
      ...clip,
      recorded: found.has(clip.name),
      ready: alternatives.some((names) => names.every((name) => found.has(name))),
    })),
  })
}

function clipNameParam(req) {
  const name = req.params.name
  if (!name || name.length > 80 || clipName(name) !== name) throw new AppError(400, 'Nama klip tidak valid', 'VALIDATION_ERROR')
  return name
}

async function showClip(req, res) {
  const name = clipNameParam(req)
  try {
    sendAudio(res, await voiceClips.read(name))
  } catch {
    throw new AppError(404, 'Klip belum direkam', 'NOT_FOUND')
  }
}

async function saveClip(req, res) {
  const name = clipNameParam(req)
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) throw new AppError(400, 'Kirim file WAV sebagai body', 'VALIDATION_ERROR')
  try {
    await voiceClips.save(name, req.body)
  } catch (error) {
    throw new AppError(400, error.message, 'VALIDATION_ERROR')
  }
  res.status(204).end()
}

module.exports = { announcement, preview, voices, clips, showClip, saveClip }
