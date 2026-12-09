const { DataTypes, Model } = require('sequelize')
const { sequelize, writeTransaction } = require('../config/database')

const DEFAULT_SETTINGS = {
  businessName: 'Kyu',
  logoUrl: null,
  ttsVoice: 'id-ID',
  ttsTemplate: 'Nomor antrian {code}, silakan ke {servicePoint}',
  printerWidth: 58,
}

// Simpan pengaturan sebagai key-value supaya opsi baru tidak butuh perubahan tabel.
class Setting extends Model {
  static async getAll() {
    const rows = await Setting.findAll()
    const stored = Object.fromEntries(rows.map((row) => [row.key, row.value]))
    return { ...DEFAULT_SETTINGS, ...stored }
  }

  static async setMany(values) {
    const entries = Object.entries(values)
    await writeTransaction(async (transaction) => {
      for (const [key, value] of entries) {
        await Setting.upsert({ key, value }, { transaction })
      }
    })
    return Setting.getAll()
  }
}

Setting.init(
  {
    key: { type: DataTypes.STRING, primaryKey: true },
    value: { type: DataTypes.JSON },
  },
  { sequelize, tableName: 'settings', underscored: true },
)

module.exports = Setting
