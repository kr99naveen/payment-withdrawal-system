const mongoose = require("mongoose");

const OutboxEventSchema = new mongoose.Schema(
    {
        eventType: String,
        aggregateId: String,
        payload: Object,

        status: {
            type: String,
            enum: ["PENDING", "PROCESSING", "PUBLISHED"],
            default: "PENDING",
        },

        processingStartedAt: Date,
        publishedAt: Date,
        lastError: String,
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("OutboxEvent", OutboxEventSchema);