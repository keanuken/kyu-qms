const { ZodError } = require('zod')
const { UniqueConstraintError, ValidationError } = require('sequelize')
const { AppError } = require('../errors')

function notFound(req, _res, next) {
  next(new AppError(404, `Endpoint ${req.method} ${req.path} tidak ditemukan`, 'NOT_FOUND'))
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { code: error.code, message: error.message } })
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Data yang dikirim tidak valid',
        details: error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
      },
    })
  }

  if (error instanceof UniqueConstraintError) {
    return res.status(409).json({
      error: { code: 'DUPLICATE', message: 'Data sudah ada', details: error.errors.map((item) => item.path) },
    })
  }

  if (error instanceof ValidationError) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: error.errors.map((item) => item.message).join(', ') },
    })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Body bukan JSON yang valid' } })
  }

  console.error(error)
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Terjadi kesalahan di server' } })
}

module.exports = { notFound, errorHandler }
