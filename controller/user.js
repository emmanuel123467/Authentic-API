const userModel = require('../models/user')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const otp_generator = require('otp-generator')
const { sendEmail } = require('../utils/sendEmail')

exports.signUp = async (req, res) => {
  try {
    const { fullName, email, password, gender, age } = req.body

    const emailLowerCase = email.toLowerCase()
    const userExists = await userModel.findOne({ email: emailLowerCase })
    if (userExists) {
      return res.status(400).json({
        message: 'User already exists'
      })
    }

    const saltedRounds = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, saltedRounds)

    const otp = otp_generator.generate(6, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false })

    const newUser = new userModel({
      fullName,
      email: emailLowerCase,
      password: hashedPassword,
      gender,
      age,
      otp,
      isEmailVerified: false,
      status: 'Pending'
    })

    await newUser.save()

    const emailContent = {
      subject: 'Email Verification',
      email: newUser.email,
      name: newUser.fullName,
      htmlContent: `<p>Hello ${newUser.fullName},</p><p>Use this OTP to verify your email: <b>${otp}</b></p>`
    }

    await sendEmail(emailContent)

    res.status(201).json({
      message: 'User registered successfully, please check your email for OTP',
      data: newUser
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.getAllUsers = async (req, res) => {
  try {
    const users = await userModel.find()

    res.status(200).json({
      message: ` All users found successfully `,
      count: users.length,
      data: users
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.getOneUser = async (req, res) => {
  try {
    const { id } = req.params
    const user = await userModel.findById(id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    res.status(200).json({
      message: ` User found successfully `,
      data: user
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params
    const { fullName, gender, email, password, age } = req.body

    const user = await userModel.findById(id)
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      })
    }

    const data = {
      fullName,
      gender,
      email,
      password,
      age
    }

    if (email && email !== user.email) {
      const emailExists = await userModel.findOne({ email: email.toLowerCase() })
      if (emailExists) {
        return res.status(400).json({
          message: 'Email already in use'
        })
      }
    }

    if (password) {
      const saltedRounds = await bcrypt.genSalt(10)
      data.password = await bcrypt.hash(password, saltedRounds)
    } else {
      delete data.password
    }

    if (email) {
      data.email = email.toLowerCase()
    }

    const updatedUser = await userModel.findByIdAndUpdate(id, data, { new: true })

    res.status(200).json({
      message: ` User updated successfully `,
      data: updatedUser
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    console.log(isPasswordCorrect);
    if (isPasswordCorrect == false) {
      return res.status(400).json({
        message: 'Invalid Password'
      });
    }

    if (user.isEmailVerified == false) {
      return res.status(400).json({
        message: 'Please verify your email first'
      })
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' })

    res.status(200).json({
      message: 'Login successful',
      token,
      data: user
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userModel.findById(id);

    if (!user) {
      return res.status(404).json({
        message: 'user not found'
      });
    }

    await userModel.findByIdAndDelete(id);

    res.status(200).json({
      message: 'user deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'server error',
      data: error.message
    });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await userModel.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(400).json({
        message: 'User not found'
      })
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        message: 'Invalid OTP'
      })
    }

    user.isEmailVerified = true;
    user.status = "Active";
    user.otp = null

    // Save the Changes to the Database
    await user.save()

    res.status(200).json({
      message: 'Account verified successful',
      data: user
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await userModel.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const otp = otp_generator.generate(6, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false })

    user.otp = otp
    await user.save()

    const emailContent = {
      subject: 'Password Reset',
      email: user.email,
      name: user.fullName,
      htmlContent: `<p>Hello ${user.fullName},</p><p>Use this OTP to reset your password: <b>${otp}</b></p>`
    }

    await sendEmail(emailContent)

    res.status(200).json({
      message: 'Password reset OTP sent to your email',
      data: user
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;
    const user = await userModel.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        message: 'Invalid OTP'
      })
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Confirm password does not match"
      })
    }

    const saltedRounds = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(newPassword, saltedRounds)

    user.password = hashedPassword
    user.otp = null
    await user.save()

    res.status(200).json({
      message: 'Password reset successful'
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}