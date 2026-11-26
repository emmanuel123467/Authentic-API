const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true,
    select: false
  },

  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true
  },

  age: {
    type: Number,
    required: true
  },

  otp: {
    type: String,
    default: null
  },

  isEmailVerified: {
    type: Boolean,
    default: false
  },

  status: {
    type: String,
    enum: ['Pending', 'Active'],
    default: 'Pending'
  }
}, { timestamps: true })

const userModel = mongoose.model('User', userSchema)

module.exports = userModel