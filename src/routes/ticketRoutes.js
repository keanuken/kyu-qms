const { Router } = require('express')
const ticketController = require('../controllers/ticketController')
const { authenticate, optionalAuth } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = Router()

router.post('/', optionalAuth, validateBody(validators.createTicket), ticketController.create)
router.get('/track/:publicId', ticketController.track)

router.get('/', authenticate, ticketController.list)
router.get('/:id', authenticate, ticketController.show)
router.post('/:id/call', authenticate, validateBody(validators.callTicket), ticketController.call)
router.post('/:id/recall', authenticate, ticketController.recall)
router.post('/:id/serve', authenticate, ticketController.serve)
router.post('/:id/finish', authenticate, ticketController.finish)
router.post('/:id/skip', authenticate, ticketController.skip)
router.post('/:id/transfer', authenticate, validateBody(validators.transferTicket), ticketController.transfer)

module.exports = router
