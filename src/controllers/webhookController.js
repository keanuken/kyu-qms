const { AppError } = require('../errors')
const { Webhook } = require('../models')
const webhookService = require('../services/webhook')

async function findOrFail(id) {
  const webhook = await Webhook.findByPk(id)
  if (!webhook) throw new AppError(404, 'Webhook tidak ditemukan', 'WEBHOOK_NOT_FOUND')
  return webhook
}

async function list(_req, res) {
  res.json({ data: await Webhook.findAll({ order: [['id', 'ASC']] }) })
}

async function create(req, res) {
  res.status(201).json({ data: await Webhook.create(req.body) })
}

async function update(req, res) {
  const webhook = await findOrFail(req.params.id)
  await webhook.update(req.body)
  res.json({ data: webhook })
}

async function destroy(req, res) {
  const webhook = await findOrFail(req.params.id)
  await webhook.destroy()
  res.status(204).end()
}

// Kirim event contoh supaya developer bisa mengecek endpoint dan verifikasi signature-nya.
async function test(req, res) {
  const webhook = await findOrFail(req.params.id)
  const result = await webhookService.deliver(webhook, 'webhook.test', {
    message: 'Ini event percobaan dari Kyu',
  })
  res.json({ data: result })
}

module.exports = { list, create, update, destroy, test }
