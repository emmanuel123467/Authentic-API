const postModel = require('../models/post')
const userModel = require('../models/user')

exports.createPost = async (req, res) => {
  try {
    const { title, content, image } = req.body
    const { userId } = req.params

    const user = await userModel.findById(userId)
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const newPost = new postModel({
      title,
      content,
      image,
      user: userId
    })

    await newPost.save()

    res.status(201).json({
      message: 'Post created successfully',
      data: newPost
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.getAllPosts = async (req, res) => {
  try {
    const posts = await postModel.find().populate('user', 'fullName email')

    res.status(200).json({
      message: ` All posts found successfully `,
      count: posts.length,
      data: posts
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.getOnePost = async (req, res) => {
  try {
    const { id } = req.params
    const post = await postModel.findById(id).populate('user', 'fullName email')

    if (!post) {
      return res.status(404).json({
        message: 'Post not found'
      })
    }

    res.status(200).json({
      message: ` Post found successfully `,
      data: post
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params

    const user = await userModel.findById(userId)
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const posts = await postModel.find({ user: userId }).populate('user', 'fullName email')

    res.status(200).json({
      message: ` User posts found successfully `,
      count: posts.length,
      data: posts
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params
    const { title, content, image } = req.body

    const post = await postModel.findById(id)
    if (!post) {
      return res.status(404).json({
        message: 'Post not found'
      })
    }

    const data = {
      title,
      content,
      image
    }

    const updatedPost = await postModel.findByIdAndUpdate(id, data, { new: true })

    res.status(200).json({
      message: ` Post updated successfully `,
      data: updatedPost
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
}

exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await postModel.findById(id);

    if (!post) {
      return res.status(404).json({
        message: 'post not found'
      });
    }

    await postModel.findByIdAndDelete(id);

    res.status(200).json({
      message: 'post deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'server error',
      data: error.message
    });
  }
};