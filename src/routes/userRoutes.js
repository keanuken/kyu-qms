const { Router } = require('express')
const userController = require('../controllers/userController')
const { authenticate, authorize } = require('../middlewares/auth')
const { validateBody } = require('../middlewares/validate')
const validators = require('../validators')

const router = Router()

router.use(authenticate, authorize('admin'))
router.get('/', userController.list)
router.post('/', validateBody(validators.createUser), userController.create)
router.patch('/:id', validateBody(validators.updateUser), userController.update)

module.exports = router
