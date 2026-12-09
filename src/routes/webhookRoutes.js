const { Router } = require('express')
const webhookController = require('../controllers/webhookController')
const { authenticate, authorize } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = Router()

router.use(authenticate, authorize('admin'))
router.get('/', webhookController.list)
router.post('/', validateBody(validators.createWebhook), webhookController.create)
router.patch('/:id', validateBody(validators.updateWebhook), webhookController.update)
router.delete('/:id', webhookController.destroy)
router.post('/:id/test', webhookController.test)

module.exports = router
