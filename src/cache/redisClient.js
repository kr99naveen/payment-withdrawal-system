const redis = require("redis");
const env = require("../config/env");

const client = redis.createClient({
    url: `redis://${env.redis.host}:${env.redis.port}`,
});

client.connect();

client.on("error", (err) => {
    console.error("Redis Error :: ", err);
});

module.exports = client;