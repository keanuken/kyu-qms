const { DataTypes, Model } = require('sequelize')
const { sequelize } = require('../config/database')

// Counter nomor antrian per layanan per hari. Dipisah dari tabel tickets supaya
// tidak perlu MAX(number) + 1 yang rawan nomor dobel saat diakses bersamaan.
class QueueSequence extends Model {
  static async next(serviceId, queueDate, transaction) {
    const [sequence] = await QueueSequence.findOrCreate({
      where: { serviceId, queueDate },
      defaults: { lastNumber: 0 },
      transaction,
    })
    await sequence.increment('lastNumber', { transaction })
    await sequence.reload({ transaction })
    return sequence.lastNumber
  }
}

QueueSequence.init(
  {
    serviceId: { type: DataTypes.INTEGER, primaryKey: true },
    queueDate: { type: DataTypes.DATEONLY, primaryKey: true },
    lastNumber: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { sequelize, tableName: 'queue_sequences', underscored: true, timestamps: false },
)

module.exports = QueueSequence
