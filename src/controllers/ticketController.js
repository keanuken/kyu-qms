const { AppError } = require('../errors')
const { QueueReset, Ticket } = require('../models')
const validators = require('../validators')
const clock = require('../services/clock')
const events = require('../services/events')

const PUBLIC_SOURCES = ['qr', 'kiosk']

async function findOrFail(id) {
  const ticket = await Ticket.findDetailed(id)
  if (!ticket) throw new AppError(404, 'Tiket tidak ditemukan', 'TICKET_NOT_FOUND')
  return ticket
}

// Tanpa login hanya boleh dari QR/kiosk. Petugas yang login default-nya "staff".
async function create(req, res) {
  const source = req.body.source ?? (req.user ? 'staff' : 'qr')
  if (!req.user && !PUBLIC_SOURCES.includes(source)) {
    throw new AppError(401, `Sumber "${source}" hanya untuk petugas yang sudah login`, 'UNAUTHENTICATED')
  }

  const ticket = await Ticket.take({ ...req.body, source })
  events.publish('ticket.created', ticket)

  const position = await ticket.position()
  res.status(201).json({ data: { ...ticket.toJSON(), position } })
}

async function list(req, res) {
  const filters = validators.listTickets.parse(req.query)
  const where = { queueDate: filters.date ?? clock.today() }
  if (filters.status) where.status = filters.status
  if (filters.serviceId) where.serviceId = filters.serviceId
  if (filters.servicePointId) where.servicePointId = filters.servicePointId

  const tickets = await Ticket.findAll({
    where,
    include: ['service', 'servicePoint'],
    order: [['id', 'ASC']],
    limit: filters.limit,
  })
  if (filters.session !== 'current') return res.json({ data: tickets })

  const boundaries = await QueueReset.boundaries(where.queueDate)
  res.json({ data: tickets.filter((ticket) => QueueReset.inCurrentQueue(ticket, boundaries)) })
}

async function show(req, res) {
  res.json({ data: await findOrFail(req.params.id) })
}

// Dipakai halaman lacak di HP pelanggan (scan QR). Hanya data yang aman ditampilkan publik.
async function track(req, res) {
  const ticket = await Ticket.findOne({ where: { publicId: req.params.publicId }, include: ['service', 'servicePoint'] })
  if (!ticket) throw new AppError(404, 'Tiket tidak ditemukan', 'TICKET_NOT_FOUND')

  res.json({
    data: {
      code: ticket.code,
      status: ticket.status,
      serviceName: ticket.service.name,
      servicePointName: ticket.servicePoint?.name ?? null,
      position: await ticket.position(),
      createdAt: ticket.createdAt,
      calledAt: ticket.calledAt,
    },
  })
}

function statusAction(method, eventType) {
  return async (req, res) => {
    const ticket = await findOrFail(req.params.id)
    const updated = await ticket[method](req.user.id)
    events.publish(eventType, updated)
    res.json({ data: updated })
  }
}

async function call(req, res) {
  const ticket = await findOrFail(req.params.id)
  const updated = await ticket.callAt({ servicePointId: req.body.servicePointId, userId: req.user.id })
  events.publish('ticket.called', updated)
  res.json({ data: updated })
}

async function recall(req, res) {
  const ticket = await findOrFail(req.params.id)
  const { ticket: updated, repeated } = await ticket.recall(req.user.id)
  if (!repeated) events.publish('ticket.recalled', updated)
  res.json({ data: updated })
}

async function transfer(req, res) {
  const ticket = await findOrFail(req.params.id)
  const result = await ticket.transfer({ serviceId: req.body.serviceId, userId: req.user.id })
  events.publish('ticket.transferred', result.from)
  events.publish('ticket.created', result.to)
  res.json({ data: result })
}

module.exports = {
  create,
  list,
  show,
  track,
  transfer,
  call,
  recall,
  serve: statusAction('serve', 'ticket.serving'),
  finish: statusAction('finish', 'ticket.done'),
  skip: statusAction('skip', 'ticket.skipped'),
}
