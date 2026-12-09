const { Sequelize, Transaction } = require('sequelize')
const config = require('./index')

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: config.dbStorage,
  logging: false,
})

// Sequelize membuka koneksi SQLite terpisah untuk setiap transaksi. Tanpa busy timeout,
// dua kiosk yang mengambil tiket bersamaan langsung gagal SQLITE_BUSY alih-alih menunggu giliran.
// Dialek SQLite di Sequelize v6 tidak menjalankan hook afterConnect, jadi diatur di sini.
const { connectionManager } = sequelize
const getConnection = connectionManager.getConnection.bind(connectionManager)
connectionManager.getConnection = async (options) => {
  const connection = await getConnection(options)
  connection.configure('busyTimeout', 5000)
  return connection
}

// SQLite hanya mengizinkan satu penulis. Kalau banyak transaksi menunggu kunci bersamaan,
// semuanya menahan thread pool libuv dan transaksi yang sedang memegang kunci tidak bisa lanjut
// (deadlock sampai timeout). Karena itu transaksi tulis diantrekan di dalam proses.
let writeQueue = Promise.resolve()

function writeTransaction(callback) {
  const run = () => sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, callback)
  const result = writeQueue.then(run, run)
  writeQueue = result.catch(() => {})
  return result
}

async function prepareDatabase() {
  if (config.dbStorage !== ':memory:') {
    await sequelize.query('PRAGMA journal_mode = WAL')
  }
  await sequelize.sync()
}

module.exports = { sequelize, prepareDatabase, writeTransaction }
