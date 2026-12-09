const { AppError } = require('../errors')
const { Service } = require('../models')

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

module.exports = { list, create, update }
