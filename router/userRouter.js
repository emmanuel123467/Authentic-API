const express = require('express')
const router = express.Router()
const userController = require('../controller/user')
const { authenticate } = require('../middleware/auth')

router.post('/signUp', userController.signUp)
router.post('/verifyEmail', userController.verifyEmail)
router.post('/login', userController.login)
router.post('/forgotPassword', userController.forgotPassword)
router.post('/resetPassword', userController.resetPassword)

router.get('/getAllUsers', userController.getAllUsers)
router.get('/getOneUser/:id', authenticate, userController.getOneUser)
router.put('/updateUser/:id', authenticate, userController.updateUser)
router.delete('/deleteUser/:id', authenticate, userController.deleteUser)

module.exports = router