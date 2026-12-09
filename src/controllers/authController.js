const { AppError } = require('../errors')
const { User } = require('../models')
const { signToken } = require('../middlewares/auth')

async function login(req, res) {
  const user = await User.findOne({ where: { username: req.body.username.toLowerCase() } })
  const isValid = user?.isActive && (await user.checkPassword(req.body.password))
  if (!isValid) throw new AppError(401, 'Username atau password salah', 'INVALID_CREDENTIALS')

  res.json({ token: signToken(user), user })
}

function me(req, res) {
  res.json({ user: req.user })
}

module.exports = { login, me }
