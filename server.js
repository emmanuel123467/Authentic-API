require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')

const userRouter = require('./router/userRouter')
const postRouter = require('./router/postRouter')

const app = express()

app.use(express.json())

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to Authentic API'
  })
})

app.use('/api/users', userRouter)
app.use('/api/posts', postRouter)

const PORT = process.env.PORT || 5000
const MONGODB_URI = process.env.MONGO_DB_URI

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.log(error.message)
  })