const jwt = require('jsonwebtoken')
const userModel = require('../models/user')

const authenticate = async (req, res, next) => {
  try {
    const auth = req.headers.authorization
    if (!auth) {
      return res.status(401).json({ message: "Auth not found" })
    }

    const token = auth.split(' ')[1]
    if (!token) {
      return res.status(401).json({ message: "Token not found" })
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET)
    const user = await userModel.findById(decodedToken.id)
    if (!user) {
      return res.status(401).json({ message: "User not found" })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ message: "Token is invalid or expired", error: error.message })
  }
}

module.exports = { authenticate }