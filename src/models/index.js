const { sequelize, prepareDatabase, writeTransaction } = require('../config/database')
const Service = require('./service')
const ServicePoint = require('./servicePoint')
const User = require('./user')
const QueueSequence = require('./queueSequence')
const QueueReset = require('./queueReset')
const Ticket = require('./ticket')
const TicketEvent = require('./ticketEvent')
const Webhook = require('./webhook')
const Setting = require('./setting')

ServicePoint.belongsToMany(Service, {
  through: 'service_point_services',
  as: 'services',
  foreignKey: 'service_point_id',
  otherKey: 'service_id',
})
Service.belongsToMany(ServicePoint, {
  through: 'service_point_services',
  as: 'servicePoints',
  foreignKey: 'service_id',
  otherKey: 'service_point_id',
})

QueueSequence.belongsTo(Service, { as: 'service', foreignKey: 'serviceId' })

Ticket.belongsTo(Service, { as: 'service', foreignKey: 'serviceId' })
Ticket.belongsTo(ServicePoint, { as: 'servicePoint', foreignKey: 'servicePointId' })
Ticket.belongsTo(User, { as: 'server', foreignKey: 'servedBy' })
Ticket.belongsTo(Ticket, { as: 'transferredFrom', foreignKey: 'transferredFromId' })
Ticket.hasMany(TicketEvent, { as: 'events', foreignKey: 'ticketId' })
TicketEvent.belongsTo(Ticket, { as: 'ticket', foreignKey: 'ticketId' })

module.exports = {
  sequelize,
  prepareDatabase,
  writeTransaction,
  Service,
  ServicePoint,
  User,
  QueueSequence,
  QueueReset,
  Ticket,
  TicketEvent,
  Webhook,
  Setting,
}
