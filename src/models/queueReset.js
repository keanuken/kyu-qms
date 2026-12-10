const { DataTypes, Model } = require('sequelize')
const { sequelize } = require('../config/database')

// Titik reset antrian sebuah layanan di hari itu (misalnya pergantian shift). Nomor di kolom
// tickets.number tetap naik terus karena unik per layanan per hari; yang dimulai lagi dari 001
// hanya kode yang tampil, dihitung dari afterNumber. Tiket dengan id <= afterTicketId milik
// antrian sebelum reset dan tidak ditampilkan lagi di layar maupun halaman petugas.
class QueueReset extends Model {
  static async latest(serviceId, queueDate, transaction) {
    return QueueReset.findOne({
      where: { serviceId, queueDate },
      order: [['id', 'DESC']],
      transaction,
    })
  }

  // Batas antrian yang sedang berjalan per layanan: Map serviceId -> afterTicketId.
  static async boundaries(queueDate) {
    const resets = await QueueReset.findAll({ where: { queueDate }, order: [['id', 'ASC']] })
    return new Map(resets.map((reset) => [reset.serviceId, reset.afterTicketId]))
  }

  static inCurrentQueue(ticket, boundaries) {
    return ticket.id > (boundaries.get(ticket.serviceId) ?? 0)
  }
}

QueueReset.init(
  {
    serviceId: { type: DataTypes.INTEGER, allowNull: false },
    queueDate: { type: DataTypes.DATEONLY, allowNull: false },
    afterNumber: { type: DataTypes.INTEGER, allowNull: false },
    afterTicketId: { type: DataTypes.INTEGER, allowNull: false },
    userId: { type: DataTypes.INTEGER },
  },
  {
    sequelize,
    tableName: 'queue_resets',
    underscored: true,
    updatedAt: false,
    indexes: [{ fields: ['queue_date', 'service_id'] }],
  },
)

module.exports = QueueReset
