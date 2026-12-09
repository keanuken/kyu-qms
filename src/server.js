const http = require('node:http')
const config = require('./config')
const app = require('./app')
const realtime = require('./services/realtime')
const { prepareDatabase, User } = require('./models')

async function start() {
  await prepareDatabase()

  const admin = await User.ensureAdmin(config.admin)
  if (admin) {
    console.log(`Akun admin dibuat: ${admin.username} (segera ganti password-nya)`)
  }

  const server = http.createServer(app)
  realtime.attach(server)

  server.listen(config.port, () => {
    console.log(`Kyu berjalan di http://localhost:${config.port}`)
    console.log(`Dokumentasi API: http://localhost:${config.port}/docs`)
  })
}

start().catch((error) => {
  console.error('Gagal menjalankan Kyu:', error)
  process.exit(1)
})
