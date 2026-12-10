const { Router } = require('express')
const ttsController = require('../controllers/ttsController')
const { authenticate, authorize } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = Router()

router.get('/announcement', ttsController.announcement)
router.get('/voices', authenticate, authorize('admin'), ttsController.voices)
router.post('/preview', authenticate, authorize('admin'), validateBody(validators.ttsPreview), ttsController.preview)

module.exports = router
