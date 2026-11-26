const mongoose = require('mongoose');
// const URI = process.env.MONGO_DB_URI
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_DB_URI);
    console.log('connected to databse sucessfully');
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

module.exports = { connectDB };