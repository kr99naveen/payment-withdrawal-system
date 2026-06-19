const mongoose = require("mongoose");

const env = require("./env");
const logger = require("./logger");

async function connectDB() {
    try {
        await mongoose.connect(env.mongoUri);

        logger.info("MongoDB connected");
    } catch (error) {
        logger.error(error);

        process.exit(1);
    }
}

module.exports = connectDB;