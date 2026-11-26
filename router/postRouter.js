const express = require('express')
const router = express.Router()
const postController = require('../controller/post')
const { authenticate } = require('../middleware/auth')

router.post('/createPost/:userId', authenticate, postController.createPost)
router.get('/getAllPosts', postController.getAllPosts)
router.get('/getOnePost/:id', postController.getOnePost)
router.get('/getUserPosts/:userId', postController.getUserPosts)
router.put('/updatePost/:id', authenticate, postController.updatePost)
router.delete('/deletePost/:id', authenticate, postController.deletePost)

module.exports = router