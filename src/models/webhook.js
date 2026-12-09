const crypto = require('node:crypto')
const { DataTypes, Model } = require('sequelize')
const { sequelize } = require('../config/database')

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
