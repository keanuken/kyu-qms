const jwt = require('jsonwebtoken')
const config = require('../config')
const { AppError } = require('../errors')
const { User } = require('../models')

async function readUser(req) {
  const header = req.get('Authorization') ?? ''
  if (!header.startsWith('Bearer ')) return null

  try {
    const payload = jwt.verify(header.slice('Bearer '.length), config.jwtSecret)
    const user = await User.findByPk(Number(payload.sub))
    return user?.isActive ? user : null
  } catch {
    return null
  }
}

async function authenticate(req, _res, next) {
  req.user = await readUser(req)
  if (!req.user) throw new AppError(401, 'Silakan login terlebih dahulu', 'UNAUTHENTICATED')
  next()
}

// Untuk endpoint publik yang perilakunya berbeda kalau diakses petugas (misalnya ambil tiket).
async function optionalAuth(req, _res, next) {
  req.user = await readUser(req)
  next()
}

function authorize(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, 'Anda tidak punya akses ke fitur ini', 'FORBIDDEN')
    }
    next()
  }
}

function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  })
}

module.exports = { authenticate, optionalAuth, authorize, signToken }
