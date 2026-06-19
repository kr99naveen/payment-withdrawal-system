require("dotenv").config();

module.exports = {
    port: process.env.PORT,

    mongoUri: process.env.MONGO_URI,

    redis: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
    },

    kafka: {
        broker: process.env.KAFKA_BROKER,
        consumerGroup: process.env.CONSUMER_GROUP,
    },

    nodeEnv: process.env.NODE_ENV,

    logLevel: process.env.LOG_LEVEL,
};