const { Router } = require('express')
const authController = require('../controllers/authController')
const { authenticate } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = Router()

router.post('/login', validateBody(validators.login), authController.login)
router.get('/me', authenticate, authController.me)

module.exports = router
