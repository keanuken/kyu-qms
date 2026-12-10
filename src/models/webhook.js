const crypto = require('node:crypto')
const { DataTypes, Model } = require('sequelize')
const { sequelize } = require('../config/database')
const { EVENT_TYPES: TICKET_EVENT_TYPES } = require('./ticketEvent')

// queue.reset bukan perubahan satu tiket, jadi tidak dicatat di ticket_events,
// tapi tetap perlu dikirim ke sistem lain (misalnya untuk menutup sesi shift).
const EVENT_TYPES = [...TICKET_EVENT_TYPES, 'queue.reset']

class Webhook extends Model {
  listensTo(eventType) {
    return this.events.includes('*') || this.events.includes(eventType)
  }
}

Webhook.init(
  {
    url: { type: DataTypes.STRING, allowNull: false },
    secret: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: () => crypto.randomBytes(24).toString('hex'),
    },
    events: { type: DataTypes.JSON, allowNull: false, defaultValue: ['*'] },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    lastStatusCode: { type: DataTypes.INTEGER },
    lastError: { type: DataTypes.STRING },
    lastDeliveredAt: { type: DataTypes.DATE },
  },
  { sequelize, tableName: 'webhooks', underscored: true },
)

module.exports = Webhook
module.exports.EVENT_TYPES = EVENT_TYPES
