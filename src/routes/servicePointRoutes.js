const { Router } = require('express')
const servicePointController = require('../controllers/servicePointController')
const { authenticate, authorize } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = Router()

router.use(authenticate)
router.get('/', servicePointController.list)
router.post('/', authorize('admin'), validateBody(validators.createServicePoint), servicePointController.create)
router.patch('/:id', authorize('admin'), validateBody(validators.updateServicePoint), servicePointController.update)
router.post('/:id/call-next', servicePointController.callNext)

module.exports = router
