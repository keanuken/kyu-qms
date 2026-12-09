const { DataTypes, Model } = require('sequelize')
const { sequelize } = require('../config/database')

const EVENT_TYPES = [
  'ticket.created',
  'ticket.called',
  'ticket.recalled',
  'ticket.serving',
  'ticket.done',
  'ticket.skipped',
  'ticket.transferred',
]

// Log setiap perubahan tiket: sumber laporan, audit, dan payload webhook.
class TicketEvent extends Model {}

TicketEvent.init(
  {
    ticketId: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [EVENT_TYPES] } },
    servicePointId: { type: DataTypes.INTEGER },
    userId: { type: DataTypes.INTEGER },
  },
  { sequelize, tableName: 'ticket_events', underscored: true, updatedAt: false },
)

module.exports = TicketEvent
module.exports.EVENT_TYPES = EVENT_TYPES
