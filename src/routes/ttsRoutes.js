const express = require('express')
const ttsController = require('../controllers/ttsController')
const { authenticate, authorize } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = express.Router()
const adminOnly = [authenticate, authorize('admin')]

router.get('/announcement', ttsController.announcement)
router.post('/preview', adminOnly, validateBody(validators.ttsPreview), ttsController.preview)
router.get('/voices', adminOnly, ttsController.voices)
router.get('/clips', adminOnly, ttsController.clips)
router.get('/clips/:name', adminOnly, ttsController.showClip)
router.put('/clips/:name', adminOnly, express.raw({ type: () => true, limit: '5mb' }), ttsController.saveClip)

module.exports = router
