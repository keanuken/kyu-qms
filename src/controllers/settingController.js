const { Setting } = require('../models')

async function show(_req, res) {
  res.json({ data: await Setting.getAll() })
}

async function update(req, res) {
  res.json({ data: await Setting.setMany(req.body) })
}

module.exports = { show, update }
