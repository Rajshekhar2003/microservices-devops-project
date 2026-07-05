const mongoose = require("mongoose");
require("dotenv").config();

async function connectMongoDB() {
  await mongoose.connect(process.env.MONGO_URL);
  console.log("MongoDB connected successfully");
}

module.exports = connectMongoDB;