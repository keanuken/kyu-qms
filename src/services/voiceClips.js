const fs = require('node:fs/promises')
const path = require('node:path')
const config = require('../config')

const PCM = 1
// Sisa sunyi di awal/akhir rekaman dipotong supaya sambungan antar klip tidak terdengar tersendat.
const SILENCE_THRESHOLD = 500
const EDGE_PADDING_MS = 20

function clipPath(name) {
  return path.join(config.voiceClipsDir, `${name}.wav`)
}

// Baca WAV PCM 16-bit. Chunk selain "fmt " dan "data" (LIST, fact, dsb.) dilewati.
function readWav(buffer) {
  if (buffer.length < 12 || buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error('Bukan file WAV')
  }
  let format = null
  let data = null
  let offset = 12
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString('ascii', offset, offset + 4)
    const size = buffer.readUInt32LE(offset + 4)
    const body = offset + 8
    if (id === 'fmt ') {
      format = {
        audioFormat: buffer.readUInt16LE(body),
        channels: buffer.readUInt16LE(body + 2),
        sampleRate: buffer.readUInt32LE(body + 4),
        bitsPerSample: buffer.readUInt16LE(body + 14),
      }
    } else if (id === 'data') {
      data = buffer.subarray(body, Math.min(body + size, buffer.length))
    }
    offset = body + size + (size % 2)
  }
  if (!format || !data) throw new Error('File WAV tidak lengkap')
  if (format.audioFormat !== PCM || format.bitsPerSample !== 16) throw new Error('Klip harus WAV PCM 16-bit')
  return { format, data }
}

function trimSilence({ format, data }) {
  const frameBytes = format.channels * 2
  const frames = Math.floor(data.length / frameBytes)
  const loud = (frame) => {
    for (let channel = 0; channel < format.channels; channel += 1) {
      if (Math.abs(data.readInt16LE(frame * frameBytes + channel * 2)) > SILENCE_THRESHOLD) return true
    }
    return false
  }
  let start = 0
  while (start < frames && !loud(start)) start += 1
  let end = frames
  while (end > start && !loud(end - 1)) end -= 1
  const padding = Math.round((format.sampleRate * EDGE_PADDING_MS) / 1000)
  return data.subarray(Math.max(0, start - padding) * frameBytes, Math.min(frames, end + padding) * frameBytes)
}

function silence(format, ms) {
  return Buffer.alloc(Math.round((format.sampleRate * ms) / 1000) * format.channels * 2)
}

function wavFile(format, chunks) {
  const data = Buffer.concat(chunks)
  const header = Buffer.alloc(44)
  header.write('RIFF', 0, 'ascii')
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVE', 8, 'ascii')
  header.write('fmt ', 12, 'ascii')
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(PCM, 20)
  header.writeUInt16LE(format.channels, 22)
  header.writeUInt32LE(format.sampleRate, 24)
  header.writeUInt32LE(format.sampleRate * format.channels * 2, 28)
  header.writeUInt16LE(format.channels * 2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36, 'ascii')
  header.writeUInt32LE(data.length, 40)
  return Buffer.concat([header, data])
}

async function existing(names) {
  const found = new Set()
  await Promise.all(
    [...new Set(names)].map(async (name) => {
      try {
        await fs.access(clipPath(name))
        found.add(name)
      } catch {
        // Klip belum direkam.
      }
    }),
  )
  return found
}

// Sambung frasa menjadi satu WAV. Kalau ada frasa yang klipnya belum lengkap, kembalikan
// daftar klip yang kurang (dari pilihan pertama) supaya admin tahu apa yang perlu direkam.
async function compose(phrases) {
  const found = await existing(phrases.flatMap((phrase) => phrase.alternatives.flat()))
  const missing = []
  const chosen = phrases.map((phrase) => {
    const usable = phrase.alternatives.find((clips) => clips.every((name) => found.has(name)))
    if (!usable) missing.push(...phrase.alternatives[phrase.alternatives.length - 1].filter((name) => !found.has(name)))
    return usable
  })
  if (missing.length) return { missing: [...new Set(missing)] }

  const cache = new Map()
  const load = async (name) => {
    if (!cache.has(name)) cache.set(name, readWav(await fs.readFile(clipPath(name))))
    return cache.get(name)
  }

  let format = null
  const chunks = []
  for (const [index, clips] of chosen.entries()) {
    for (const [position, name] of clips.entries()) {
      const wav = await load(name)
      if (!format) format = wav.format
      if (wav.format.sampleRate !== format.sampleRate || wav.format.channels !== format.channels) {
        throw new Error(`Format klip "${name}" berbeda dari klip lain. Unggah ulang lewat halaman Pengaturan.`)
      }
      chunks.push(trimSilence(wav))
      if (position < clips.length - 1) chunks.push(silence(format, 60))
    }
    chunks.push(silence(format, phrases[index].pauseAfter))
  }
  return { audio: wavFile(format, chunks) }
}

async function save(name, buffer) {
  readWav(buffer)
  await fs.mkdir(config.voiceClipsDir, { recursive: true })
  await fs.writeFile(clipPath(name), buffer)
}

async function read(name) {
  return fs.readFile(clipPath(name))
}

module.exports = { compose, existing, save, read }
