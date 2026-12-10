const { spawn } = require('node:child_process')
const crypto = require('node:crypto')
const fs = require('node:fs/promises')
const path = require('node:path')
const config = require('../config')

const MODEL_SUFFIX = '.onnx'
const SYNTH_TIMEOUT_MS = 20000

// Piper dijalankan satu per satu: PC kasir biasanya lemah, dan panggilan memang diucapkan bergiliran.
let queue = Promise.resolve()
const pending = new Map()

async function listVoices() {
  let files
  try {
    files = await fs.readdir(config.piper.voicesDir)
  } catch {
    return []
  }
  const models = files.filter((file) => file.endsWith(MODEL_SUFFIX)).sort()
  return Promise.all(models.map((file) => describeVoice(file.slice(0, -MODEL_SUFFIX.length))))
}

async function describeVoice(id) {
  const voice = { id, name: id, language: null, quality: null }
  try {
    const meta = JSON.parse(await fs.readFile(path.join(config.piper.voicesDir, `${id}${MODEL_SUFFIX}.json`), 'utf8'))
    voice.name = meta.dataset ?? id
    voice.language = meta.language?.code ?? null
    voice.quality = meta.audio?.quality ?? null
  } catch {
    // File .onnx.json kadang belum ikut diunduh; nama file sudah cukup sebagai label.
  }
  return voice
}

async function resolveVoice(preferred) {
  const voices = await listVoices()
  return voices.find((voice) => voice.id === preferred) ?? voices[0] ?? null
}

async function exists(file) {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

function runPiper(modelPath, text, outputPath) {
  return new Promise((resolve, reject) => {
    const child = spawn(config.piper.bin, ['--model', modelPath, '--output_file', outputPath], {
      stdio: ['pipe', 'ignore', 'pipe'],
      windowsHide: true,
    })
    let stderr = ''
    const timer = setTimeout(() => child.kill(), SYNTH_TIMEOUT_MS)
    child.stderr.on('data', (chunk) => {
      stderr = (stderr + chunk).slice(-2000)
    })
    child.on('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      if (code === 0) resolve()
      else reject(new Error(`Piper berhenti dengan kode ${code}: ${stderr.trim()}`))
    })
    child.stdin.end(`${text}\n`)
  })
}

// Hasil disimpan per (suara, kalimat): nomor dan nama loket berulang setiap hari, jadi
// sebagian besar panggilan cukup diambil dari cache tanpa menjalankan Piper lagi.
async function synthesize(text, preferredVoice) {
  const voice = await resolveVoice(preferredVoice)
  if (!voice) return null

  const key = crypto.createHash('sha1').update(`${voice.id}\n${text}`).digest('hex')
  const cachePath = path.join(config.piper.cacheDir, `${key}.wav`)
  if (await exists(cachePath)) return cachePath
  if (pending.has(key)) return pending.get(key)

  const job = queue.then(async () => {
    if (await exists(cachePath)) return cachePath
    await fs.mkdir(config.piper.cacheDir, { recursive: true })
    const tempPath = `${cachePath}.${process.pid}.tmp`
    try {
      await runPiper(path.join(config.piper.voicesDir, `${voice.id}${MODEL_SUFFIX}`), text, tempPath)
      await fs.rename(tempPath, cachePath)
    } catch (error) {
      await fs.rm(tempPath, { force: true })
      throw error
    }
    return cachePath
  })
  queue = job.catch(() => {})
  pending.set(key, job)
  try {
    return await job
  } finally {
    pending.delete(key)
  }
}

module.exports = { listVoices, synthesize }
