const { Router } = require('express')
const displayController = require('../controllers/displayController')

const router = Router()

router.get('/health', (_req, res) => res.json({ status: 'ok' }))
router.get('/display', displayController.show)
router.use('/auth', require('./authRoutes'))
router.use('/users', require('./userRoutes'))
router.use('/services', require('./serviceRoutes'))
router.use('/service-points', require('./servicePointRoutes'))
router.use('/tickets', require('./ticketRoutes'))
router.use('/webhooks', require('./webhookRoutes'))
router.use('/settings', require('./settingRoutes'))
router.use('/tts', require('./ttsRoutes'))

module.exports = router
