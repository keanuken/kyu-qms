const { DataTypes, Model } = require('sequelize')
const { sequelize, writeTransaction } = require('../config/database')

const TTS_ENGINES = ['clips', 'piper', 'browser']

const DEFAULT_SETTINGS = {
  businessName: 'Kyu',
  logoUrl: null,
  ttsEngine: 'clips',
  ttsPiperVoice: null,
  ttsVoice: 'id-ID',
  ttsTemplate: 'Nomor antrian {code}, silakan ke {servicePoint}',
  ttsNumberStyle: 'digits',
  printerWidth: 58,
}

// digits: "SB-001" dibaca "S B nol nol satu", sama persis dengan yang tertulis di layar, dan tidak
// tertukar dengan nama loket seperti "SB-1". number: dibaca sebagai bilangan, "S B satu".
const NUMBER_STYLES = ['digits', 'number']

const DIGIT_WORDS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']

// Semua kata yang mungkin muncul saat angka 0–9999 dibaca, jadi juga daftar klip angka yang harus direkam.
const NUMBER_WORDS = [...DIGIT_WORDS, 'sepuluh', 'sebelas', 'belas', 'puluh', 'seratus', 'ratus', 'seribu', 'ribu']

// 12 -> ['dua', 'belas'], 105 -> ['seratus', 'lima'], 2024 -> ['dua', 'ribu', 'dua', 'puluh', 'empat']
function numberWords(value) {
  const words = []
  let rest = value
  const take = (unit, single, word) => {
    const count = Math.floor(rest / unit)
    if (count === 1) words.push(single)
    else if (count > 1) words.push(...numberWords(count), word)
    rest %= unit
  }
  if (rest === 0) return ['nol']
  take(1000, 'seribu', 'ribu')
  take(100, 'seratus', 'ratus')
  if (rest === 10) return [...words, 'sepuluh']
  if (rest === 11) return [...words, 'sebelas']
  if (rest > 11 && rest < 20) return [...words, DIGIT_WORDS[rest - 10], 'belas']
  if (rest >= 20) {
    words.push(DIGIT_WORDS[Math.floor(rest / 10)], 'puluh')
    rest %= 10
  }
  if (rest > 0) words.push(DIGIT_WORDS[rest])
  return words
}

const isClipChar = (char) => (char >= 'a' && char <= 'z') || (char >= '0' && char <= '9')

// Nama file klip dari teks: "Silakan ke" -> "silakan-ke", "Loket 1" -> "loket-1".
function clipName(text) {
  const parts = []
  let current = ''
  for (const char of text.toLowerCase()) {
    if (isClipChar(char)) {
      current += char
    } else if (current) {
      parts.push(current)
      current = ''
    }
  }
  if (current) parts.push(current)
  return parts.join('-')
}

// "Loket 1" dibaca kata per kata: ['loket', 'satu'].
function wordClips(text) {
  return clipName(text)
    .split('-')
    .filter(Boolean)
    .flatMap((word) => ([...word].every((char) => char >= '0' && char <= '9') ? numberWords(Number(word)) : [word]))
}

function phraseFor(text) {
  const whole = clipName(text)
  const words = wordClips(text)
  const alternatives = [[whole]]
  if (words.length > 1 || words[0] !== whole) alternatives.push(words)
  return alternatives
}

// Simpan pengaturan sebagai key-value supaya opsi baru tidak butuh perubahan tabel.
class Setting extends Model {
  static async getAll() {
    const rows = await Setting.findAll()
    const stored = Object.fromEntries(rows.map((row) => [row.key, row.value]))
    return { ...DEFAULT_SETTINGS, ...stored }
  }

  // Kata untuk bagian angka kode tiket. Huruf prefix dieja terpisah, tanda strip tidak dibaca.
  static numberClips(number, numberStyle = 'digits') {
    if (numberStyle === 'number') return numberWords(Number(number))
    return [...number].map((digit) => DIGIT_WORDS[Number(digit)])
  }

  // Untuk Piper: angka ditulis sebagai kata supaya cara bacanya pasti, tidak bergantung model suara.
  static spokenCode(code, numberStyle = 'digits') {
    const [prefix, number] = code.split('-')
    return [...prefix.split(''), ...Setting.numberClips(number, numberStyle)].join(' ')
  }

  static announcementText(template, code, servicePointName, numberStyle) {
    return template
      .split('{code}')
      .join(Setting.spokenCode(code, numberStyle))
      .split('{servicePoint}')
      .join(servicePointName ?? '')
      .trim()
  }

  // Template dipecah menjadi teks tetap dan tempat {code} / {servicePoint}.
  static templateParts(template) {
    const parts = []
    let rest = template
    while (rest.length > 0) {
      const found = ['{code}', '{servicePoint}']
        .map((token) => ({ token, at: rest.indexOf(token) }))
        .filter((item) => item.at >= 0)
        .sort((a, b) => a.at - b.at)[0]
      const textEnd = found ? found.at : rest.length
      if (textEnd > 0) parts.push({ type: 'text', text: rest.slice(0, textEnd) })
      if (!found) break
      parts.push({ type: found.token === '{code}' ? 'code' : 'servicePoint' })
      rest = rest.slice(found.at + found.token.length)
    }
    return parts
  }

  // Kalimat panggilan sebagai daftar frasa untuk disambung dari klip rekaman. Setiap frasa punya
  // beberapa pilihan susunan klip: satu klip utuh ("loket-1") atau kata per kata ("loket", "satu").
  // pauseAfter memberi jeda seperti penyiar: lebih panjang di tempat koma.
  static announcementPhrases(template, code, servicePointName, numberStyle) {
    const [prefix, number] = code.split('-')
    const phrases = []
    for (const part of Setting.templateParts(template)) {
      if (part.type === 'code') {
        const clips = [...[...prefix].map((letter) => letter.toLowerCase()), ...Setting.numberClips(number, numberStyle)]
        phrases.push({ alternatives: [clips], pauseAfter: 150 })
      } else if (part.type === 'servicePoint') {
        phrases.push({ alternatives: phraseFor(servicePointName ?? ''), pauseAfter: 150 })
      } else {
        const last = phrases[phrases.length - 1]
        if (last && part.text.trimStart().startsWith(',')) last.pauseAfter = 350
        if (clipName(part.text)) {
          phrases.push({ alternatives: phraseFor(part.text), pauseAfter: part.text.trimEnd().endsWith(',') ? 350 : 150 })
        }
      }
    }
    return phrases
  }

  // Daftar klip yang perlu direkam untuk template ini, huruf prefix layanan, angka, dan nama loket.
  static requiredClips({ template, prefixes, servicePointNames, numberStyle = 'digits' }) {
    const label = (text) => {
      let trimmed = text.trim()
      if (trimmed.startsWith(',')) trimmed = trimmed.slice(1).trim()
      if (trimmed.endsWith(',')) trimmed = trimmed.slice(0, -1).trim()
      return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
    }
    const sentence = Setting.templateParts(template)
      .filter((part) => part.type === 'text' && clipName(part.text))
      .map((part) => ({ group: 'sentence', name: clipName(part.text), label: label(part.text), alternatives: phraseFor(part.text) }))
    const letters = [...new Set(prefixes.flatMap((prefix) => [...prefix.toLowerCase()]))].sort()
    return [
      ...sentence,
      ...letters.map((letter) => ({ group: 'letter', name: letter, label: letter.toUpperCase(), alternatives: [[letter]] })),
      ...(numberStyle === 'number' ? NUMBER_WORDS : DIGIT_WORDS).map((word) => ({ group: 'number', name: word, label: word, alternatives: [[word]] })),
      ...servicePointNames.map((name) => ({ group: 'servicePoint', name: clipName(name), label: name, alternatives: phraseFor(name) })),
    ]
  }

  static async setMany(values) {
    const entries = Object.entries(values)
    await writeTransaction(async (transaction) => {
      for (const [key, value] of entries) {
        await Setting.upsert({ key, value }, { transaction })
      }
    })
    return Setting.getAll()
  }
}

Setting.init(
  {
    key: { type: DataTypes.STRING, primaryKey: true },
    value: { type: DataTypes.JSON },
  },
  { sequelize, tableName: 'settings', underscored: true },
)

module.exports = Setting
module.exports.TTS_ENGINES = TTS_ENGINES
module.exports.NUMBER_STYLES = NUMBER_STYLES
module.exports.NUMBER_WORDS = NUMBER_WORDS
module.exports.clipName = clipName
module.exports.wordClips = wordClips
