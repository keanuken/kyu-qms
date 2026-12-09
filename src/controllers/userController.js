const { AppError } = require('../errors')
const { User } = require('../models')

async function list(_req, res) {
  const users = await User.findAll({ order: [['id', 'ASC']] })
  res.json({ data: users })
}

async function create(req, res) {
  const { password, ...fields } = req.body
  const user = User.build(fields)
  await user.setPassword(password)
  await user.save()
  res.status(201).json({ data: user })
}

async function update(req, res) {
  const user = await User.findByPk(req.params.id)
  if (!user) throw new AppError(404, 'User tidak ditemukan', 'USER_NOT_FOUND')

  const { password, ...fields } = req.body
  if (user.id === req.user.id && (fields.isActive === false || fields.role === 'operator')) {
    throw new AppError(422, 'Tidak bisa menonaktifkan atau menurunkan role akun sendiri', 'SELF_LOCKOUT')
  }

  user.set(fields)
  if (password) await user.setPassword(password)
  await user.save()
  res.json({ data: user })
}

module.exports = { list, create, update }
