const { Setting } = require('../models')
const realtime = require('../services/realtime')

async function show(_req, res) {
  res.json({ data: await Setting.getAll() })
}

// Layar TV dan HP pelanggan menyimpan pengaturan sejak halaman dibuka. Tanpa event ini,
// ganti sumber suara atau nama usaha baru terasa setelah layar dimuat ulang.
async function update(req, res) {
  const settings = await Setting.setMany(req.body)
  realtime.emit('settings.updated', { settings })
  res.json({ data: settings })
}

module.exports = { show, update }
