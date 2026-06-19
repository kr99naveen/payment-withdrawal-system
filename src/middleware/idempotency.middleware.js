const redisClient = require("../cache/redisClient");

/**
 * Prevent duplicate requests using Idempotency-Key
 */
module.exports = async function idempotencyMiddleware(req, res, next) {
    const key = req.headers["idempotency-key"];

    if (!key) {
        return res.status(400).json({
            message: "Idempotency-Key header required",
        });
    }

    const existing = await redisClient.get(key);

    if (existing) {
        return res.status(409).json({
            message: "Request either processed or processing",
            data: JSON.parse(existing),
        });
    }

    req.idempotencyKey = key;
    next();
};