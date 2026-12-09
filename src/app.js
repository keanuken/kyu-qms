const path = require('node:path')
const fs = require('node:fs')
const express = require('express')
const swaggerUi = require('swagger-ui-express')
const YAML = require('yaml')
const routes = require('./routes')
const { notFound, errorHandler } = require('./middlewares/errorHandler')

const openApiSpec = YAML.parse(fs.readFileSync(path.join(__dirname, '../docs/openapi.yaml'), 'utf8'))

const app = express()

app.use(express.json({ limit: '100kb' }))

app.get('/docs/openapi.json', (_req, res) => res.json(openApiSpec))
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, { customSiteTitle: 'Kyu API' }))
app.use('/api/v1', routes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
