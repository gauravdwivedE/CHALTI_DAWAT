const router = require('express').Router()
const { register, login, getProfile } = require('../controllers/user.controller')
const authentication = require('../middlewares/auth.middleware')

router.use(authentication)

router.post('/auth/register', register)
router.post('/auth/login', login)
router.get('/profile', getProfile)


module.exports = router