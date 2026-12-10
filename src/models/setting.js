const { DataTypes, Model } = require('sequelize')
const { sequelize, writeTransaction } = require('../config/database')

const TTS_ENGINES = ['piper', 'browser']

const DEFAULT_SETTINGS = {
  businessName: 'Kyu',
  logoUrl: null,
  ttsEngine: 'piper',
  ttsPiperVoice: null,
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

  // "A-012" dibaca "A 12" supaya TTS mengucapkan "A dua belas", bukan "A strip nol satu dua".
  static spokenCode(code) {
    const [prefix, number] = code.split('-')
    return `${prefix.split('').join(' ')} ${Number(number)}`
  }

  static announcementText(template, code, servicePointName) {
    return template.split('{code}').join(Setting.spokenCode(code)).split('{servicePoint}').join(servicePointName ?? '').trim()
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
module.exports.TTS_ENGINES = TTS_ENGINES
