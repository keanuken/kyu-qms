const { AppError } = require('../errors')
const { Service, Ticket } = require('../models')
const events = require('../services/events')

async function list(req, res) {
  const showAll = req.user?.role === 'admin' && req.query.includeInactive === 'true'
  const services = await Service.findAll({
    where: showAll ? {} : { isActive: true },
    order: [['prefix', 'ASC']],
  })
  res.json({ data: services.map((service) => ({ ...service.toJSON(), isOpenNow: service.isOpenNow() })) })
}

async function create(req, res) {
  const service = await Service.create(req.body)
  res.status(201).json({ data: service })
}

async function update(req, res) {
  const service = await Service.findByPk(req.params.id)
  if (!service) throw new AppError(404, 'Layanan tidak ditemukan', 'SERVICE_NOT_FOUND')

  await service.update(req.body)
  res.json({ data: service })
}

// Boleh oleh petugas juga: pergantian shift terjadi di loket, tidak selalu ada admin.
async function resetQueue(req, res) {
  const result = await Ticket.resetQueue({ serviceId: Number(req.params.id), userId: req.user.id })
  for (const ticket of result.closed) events.publish('ticket.skipped', ticket)
  events.publishQueueReset(result)
  res.json({ data: { serviceId: result.service.id, closed: result.closed.map((ticket) => ticket.code) } })
}

module.exports = { list, create, update, resetQueue }
