// Suara panggilan: chime dua nada lalu kalimat panggilan. Kalimat dibuat Piper di server
// (lebih natural dan sama di semua perangkat); kalau gagal, pakai suara bawaan browser.
// Browser modern menolak memutar suara sebelum ada interaksi pengguna, jadi audio baru
// dibuka lewat unlockAudio().

const AudioContextClass = window.AudioContext || window.webkitAudioContext
let audioContext = null
let queue = Promise.resolve()

export function unlockAudio() {
  if (AudioContextClass && !audioContext) audioContext = new AudioContextClass()
  if (audioContext && audioContext.state === 'suspended') audioContext.resume()
  // Ucapan kosong di dalam event klik membuka izin speechSynthesis di Chrome.
  if (window.speechSynthesis) window.speechSynthesis.speak(new SpeechSynthesisUtterance(''))
}

// Browser lama (TV box) tidak membatasi autoplay, jadi suara langsung aktif tanpa diklik.
export function isAudioAllowed() {
  if (!AudioContextClass) return false
  if (!audioContext) audioContext = new AudioContextClass()
  return audioContext.state === 'running'
}

function playChime() {
  if (!audioContext || audioContext.state !== 'running') return Promise.resolve()

  const tones = [
    { frequency: 659.25, start: 0 },
    { frequency: 523.25, start: 0.45 },
  ]
  const now = audioContext.currentTime
  for (const tone of tones) {
    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = tone.frequency
    gain.gain.setValueAtTime(0, now + tone.start)
    gain.gain.linearRampToValueAtTime(0.35, now + tone.start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, now + tone.start + 0.9)
    oscillator.connect(gain)
    gain.connect(audioContext.destination)
    oscillator.start(now + tone.start)
    oscillator.stop(now + tone.start + 0.95)
  }
  return new Promise((resolve) => setTimeout(resolve, 1300))
}

// Sama dengan Setting.spokenCode di server. digits: "SB-001" dibaca "S B 0 0 1" (nol nol satu), persis
// seperti tertulis di layar. number: dibaca bilangan, "S B 1". Tanda strip tidak dibaca.
function spokenCode(code, numberStyle) {
  const [prefix, number] = code.split('-')
  const digits = numberStyle === 'number' ? String(Number(number)) : number.split('').join(' ')
  return `${prefix.split('').join(' ')} ${digits}`
}

function speak(text, lang) {
  const synth = window.speechSynthesis
  if (!synth) return Promise.resolve()

  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = 0.9
    const voice = synth.getVoices().find((item) => item.lang.replace('_', '-') === lang)
    if (voice) utterance.voice = voice
    // Beberapa TV box tidak pernah memicu onend, jadi tetap lanjut setelah batas waktu.
    const timeout = setTimeout(resolve, 8000)
    utterance.onend = () => {
      clearTimeout(timeout)
      resolve()
    }
    synth.speak(utterance)
  })
}

function fetchAnnouncement(code, servicePointName) {
  const query = `code=${encodeURIComponent(code)}&servicePoint=${encodeURIComponent(servicePointName ?? '')}`
  // Versi lama server mengirim suara ini dengan cache sehari, jadi browser bisa terus memutar suara
  // Piper lama walau sumber suara sudah diganti. no-store memaksa selalu bertanya ke server.
  return fetch(`/api/v1/tts/announcement?${query}`, { cache: 'no-store' }).then((response) => {
    if (!response.ok) throw new Error(`TTS ${response.status}`)
    return response.arrayBuffer()
  })
}

// decodeAudioData versi callback, karena versi Promise belum ada di Chrome lama di TV box.
function playBuffer(arrayBuffer) {
  return new Promise((resolve, reject) => {
    if (!audioContext || audioContext.state !== 'running') {
      reject(new Error('Audio belum diizinkan'))
      return
    }
    audioContext.decodeAudioData(
      arrayBuffer,
      (buffer) => {
        const source = audioContext.createBufferSource()
        source.buffer = buffer
        source.connect(audioContext.destination)
        source.onended = resolve
        source.start(0)
        setTimeout(resolve, buffer.duration * 1000 + 500)
      },
      reject,
    )
  })
}

// fetchAudio bisa diganti, misalnya oleh halaman admin untuk mencoba kalimat yang belum disimpan.
export function announcementText(template, code, servicePointName, numberStyle = 'digits') {
  return template
    .split('{code}')
    .join(spokenCode(code, numberStyle))
    .split('{servicePoint}')
    .join(servicePointName ?? '')
    .trim()
}

export function announce({ code, servicePointName, template, lang, engine = 'clips', numberStyle, fetchAudio }) {
  const text = announcementText(template, code, servicePointName, numberStyle)
  const speakWithBrowser = () => speak(text, lang)
  // Unduh suara bersamaan dengan chime supaya jeda setelah chime tidak terasa.
  const audio = engine === 'browser' ? null : (fetchAudio ?? (() => fetchAnnouncement(code, servicePointName)))()
  if (audio) audio.catch(() => {})

  queue = queue
    .then(playChime)
    .then(() => (audio ? audio.then(playBuffer).catch(speakWithBrowser) : speakWithBrowser()))
  return queue
}
