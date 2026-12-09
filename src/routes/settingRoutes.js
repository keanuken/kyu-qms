const { Router } = require('express')
const settingController = require('../controllers/settingController')
const { authenticate, authorize } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = Router()

router.get('/', settingController.show)
router.put('/', authenticate, authorize('admin'), validateBody(validators.updateSettings), settingController.update)

module.exports = router
