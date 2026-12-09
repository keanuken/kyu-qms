const { AppError } = require('../errors')
const { writeTransaction, Service, ServicePoint, Ticket } = require('../models')
const events = require('../services/events')

async function findOrFail(id, options = {}) {
  const servicePoint = await ServicePoint.findByPk(id, { include: ['services'], ...options })
  if (!servicePoint) throw new AppError(404, 'Titik layanan tidak ditemukan', 'SERVICE_POINT_NOT_FOUND')
  return servicePoint
}

async function assignServices(servicePoint, serviceIds, transaction) {
  const services = await Service.findAll({ where: { id: serviceIds }, transaction })
  if (services.length !== serviceIds.length) {
    throw new AppError(422, 'Sebagian layanan tidak ditemukan', 'SERVICE_NOT_FOUND')
  }
  await servicePoint.setServices(services, { transaction })
}

async function list(_req, res) {
  const servicePoints = await ServicePoint.findAll({ include: ['services'], order: [['id', 'ASC']] })
  res.json({ data: servicePoints })
}

async function create(req, res) {
  const { serviceIds, ...fields } = req.body
  const id = await writeTransaction(async (transaction) => {
    const servicePoint = await ServicePoint.create(fields, { transaction })
    await assignServices(servicePoint, serviceIds, transaction)
    return servicePoint.id
  })
  res.status(201).json({ data: await findOrFail(id) })
}

async function update(req, res) {
  const { serviceIds, ...fields } = req.body
  const servicePoint = await findOrFail(req.params.id)
  await writeTransaction(async (transaction) => {
    await servicePoint.update(fields, { transaction })
    if (serviceIds) await assignServices(servicePoint, serviceIds, transaction)
  })
  res.json({ data: await findOrFail(servicePoint.id) })
}

async function callNext(req, res) {
  const ticket = await Ticket.callNext({ servicePointId: Number(req.params.id), userId: req.user.id })
  if (!ticket) {
    return res.json({ data: null, message: 'Tidak ada antrian yang menunggu' })
  }

  events.publish('ticket.called', ticket)
  res.json({ data: ticket })
}

module.exports = { list, create, update, callNext }
