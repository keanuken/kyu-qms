const { Router } = require('express')
const serviceController = require('../controllers/serviceController')
const { authenticate, authorize, optionalAuth } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = Router()

router.get('/', optionalAuth, serviceController.list)
router.post('/', authenticate, authorize('admin'), validateBody(validators.createService), serviceController.create)
router.patch('/:id', authenticate, authorize('admin'), validateBody(validators.updateService), serviceController.update)

module.exports = router
