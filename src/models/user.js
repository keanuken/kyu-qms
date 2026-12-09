const { DataTypes, Model } = require('sequelize')
const bcrypt = require('bcryptjs')
const { sequelize } = require('../config/database')

const USER_ROLES = ['admin', 'operator']

class User extends Model {
  checkPassword(password) {
    return bcrypt.compare(password, this.passwordHash)
  }

  async setPassword(password) {
    this.passwordHash = await bcrypt.hash(password, 10)
  }

  toJSON() {
    const data = { ...this.get() }
    delete data.passwordHash
    return data
  }

  static async ensureAdmin({ username, password }) {
    const count = await User.count()
    if (count > 0) return null

    const admin = User.build({ name: 'Administrator', username, role: 'admin' })
    await admin.setPassword(password)
    return admin.save()
  }
}

User.init(
  {
    name: { type: DataTypes.STRING, allowNull: false },
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'operator',
      validate: { isIn: [USER_ROLES] },
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'users', underscored: true },
)

module.exports = User
module.exports.USER_ROLES = USER_ROLES
