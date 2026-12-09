const { DataTypes, Model } = require('sequelize')
const { sequelize } = require('../config/database')

const SERVICE_POINT_TYPES = ['counter', 'table', 'bay', 'chair', 'room']

// Titik layanan: loket, meja restoran, bay bengkel, kursi barber, atau ruang praktik.
class ServicePoint extends Model {}

ServicePoint.init(
  {
    name: { type: DataTypes.STRING, allowNull: false },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'counter',
      validate: { isIn: [SERVICE_POINT_TYPES] },
    },
    capacity: { type: DataTypes.INTEGER },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'service_points', underscored: true },
)

module.exports = ServicePoint
module.exports.SERVICE_POINT_TYPES = SERVICE_POINT_TYPES
