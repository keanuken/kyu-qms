// Body yang lolos validasi menggantikan req.body, jadi controller hanya menerima data yang sudah bersih.
function validateBody(schema) {
  return (req, _res, next) => {
    req.body = schema.parse(req.body ?? {})
    next()
  }
}

module.exports = { validateBody }
