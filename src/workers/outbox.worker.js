const OutboxEvent = require("../models/OutboxEvent");
const { publishMessage } = require("../kafka/producer");
const logger = require("../config/logger");

async function startOutboxWorker() {
    while (true) {
        try {
            const events = await OutboxEvent.find({ status: "PENDING" }).limit(10);

            for (const event of events) {
                const locked = await OutboxEvent.findOneAndUpdate(
                    { _id: event._id, status: "PENDING" },
                    { $set: { status: "PROCESSING" } },
                    { new: true }
                );

                if (!locked) continue;

                await publishMessage("withdrawal-events", {
                    eventId: event._id.toString(),
                    eventType: event.eventType,
                    payload: event.payload,
                });

                await OutboxEvent.updateOne(
                    { _id: event._id },
                    { $set: { status: "PUBLISHED" } }
                );
            }
        } catch (err) {
            logger.error(err.message, "Outbox worker error:");
        }

        await new Promise((r) => setTimeout(r, 3000));
    }
}

module.exports = { startOutboxWorker };