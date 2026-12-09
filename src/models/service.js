const { DataTypes, Model } = require('sequelize')
const { z } = require('zod')
const { sequelize } = require('../config/database')
const clock = require('../services/clock')

class Service extends Model {
  isOpenNow(now = new Date()) {
    if (!this.isActive) return false
    if (!this.openAt || !this.closeAt) return true

    // Format "HH:mm" bisa dibandingkan langsung sebagai string.
    const time = clock.currentTime(now)
    return time >= this.openAt && time < this.closeAt
  }

  // Data tambahan per jenis usaha (pax, plat nomor, dsb.) divalidasi dari definisi form_fields.
  parseAttributes(attributes = {}) {
    const shape = {}
    for (const field of this.formFields ?? []) {
      let schema
      if (field.type === 'number') schema = z.coerce.number()
      else if (field.type === 'select') schema = z.enum(field.options)
      else schema = z.string().trim().min(1)

      shape[field.key] = field.required ? schema : schema.optional()
    }
    return z.object(shape).parse(attributes)
  }
}

Service.init(
  {
    prefix: { type: DataTypes.STRING(3), allowNull: false, unique: true },
    name: { type: DataTypes.STRING, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    openAt: { type: DataTypes.STRING(5) },
    closeAt: { type: DataTypes.STRING(5) },
    dailyQuota: { type: DataTypes.INTEGER },
    formFields: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
  },
  { sequelize, tableName: 'services', underscored: true },
)

module.exports = Service
