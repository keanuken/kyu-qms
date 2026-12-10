require('dotenv').config({ quiet: true })

const isProduction = process.env.NODE_ENV === 'production'

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET wajib diisi di produksi')
}

module.exports = {
  isProduction,
  port: Number(process.env.PORT ?? 3000),
  dbStorage: process.env.DB_STORAGE ?? './data/kyu.sqlite',
  timezone: process.env.TZ ?? 'Asia/Jakarta',
  jwtSecret: process.env.JWT_SECRET ?? 'kyu-dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '12h',
  // Klip rekaman suara panggilan (WAV), satu file per kata atau frasa.
  voiceClipsDir: process.env.VOICE_CLIPS_DIR ?? './data/suara',
  // Piper (TTS offline). Model suara *.onnx + *.onnx.json ditaruh di voicesDir.
  piper: {
    bin: process.env.PIPER_BIN ?? 'piper',
    voicesDir: process.env.PIPER_VOICES_DIR ?? './data/piper',
    cacheDir: process.env.PIPER_CACHE_DIR ?? './data/tts-cache',
  },
  admin: {
    username: process.env.ADMIN_USERNAME ?? 'admin',
    password: process.env.ADMIN_PASSWORD ?? 'admin123',
  },
}
