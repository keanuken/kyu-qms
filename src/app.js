const path = require('node:path')
const fs = require('node:fs')
const express = require('express')
const swaggerUi = require('swagger-ui-express')
const YAML = require('yaml')
const routes = require('./routes')
const { notFound, errorHandler } = require('./middlewares/errorHandler')
const pages = require('../web/pages.json')

const openApiSpec = YAML.parse(fs.readFileSync(path.join(__dirname, '../docs/openapi.yaml'), 'utf8'))
const webDist = path.join(__dirname, '../web/dist')
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60

// Nama file di web/dist/assets mengandung hash isi, jadi aman di-cache selamanya.
// HTML selalu dicek ulang supaya versi baru langsung terpakai setelah update.
function setStaticCache(res, filePath) {
  const isHashedAsset = path.basename(path.dirname(filePath)) === 'assets'
  res.set('Cache-Control', isHashedAsset ? `public, max-age=${ONE_YEAR_SECONDS}, immutable` : 'no-cache')
}

function servePage(req, res, next) {
  if (!Object.hasOwn(pages, req.params.page)) return next()

  res.set('Cache-Control', 'no-cache')
  res.sendFile(path.join(webDist, pages[req.params.page]), (error) => {
    if (!error) return
    if (error.code === 'ENOENT') {
      return res.status(503).type('text').send('Tampilan Kyu belum di-build. Jalankan: npm run build')
    }
    next(error)
  })
}

const app = express()

app.use(express.json({ limit: '100kb' }))

app.get('/docs/openapi.json', (_req, res) => res.json(openApiSpec))
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, { customSiteTitle: 'Kyu API' }))
app.use('/api/v1', routes)

app.use(express.static(webDist, { index: false, setHeaders: setStaticCache }))
app.get('/', (_req, res) => res.redirect('/petugas'))
app.get('/:page{/*rest}', servePage)

app.use(notFound)
app.use(errorHandler)

module.exports = app
