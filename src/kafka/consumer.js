const { Kafka } = require("kafkajs");
const env = require("../config/env");
const logger = require("../config/logger");

const kafka = new Kafka({
    clientId: env.kafka.clientId,
    brokers: [env.kafka.broker],
});

const consumer = kafka.consumer({
    groupId: env.kafka.consumerGroup,
});

async function startConsumer(processMessage) {
    await consumer.connect();
    console.log("Kafka Consumer connected");

    await consumer.subscribe({
        topic: "withdrawal-events",
        fromBeginning: false,
    });

    await consumer.run({
        autoCommit: false,
        eachMessage: async ({ topic, partition, message }) => {
            try {
                await processMessage(message);
                await consumer.commitOffsets([
                    {
                        topic,
                        partition,
                        offset: (BigInt(message.offset) + 1n).toString(),
                    },
                ]);

                logger.info(`Successfully processed and committed offset: ${message.offset}`);
            } catch (error) {
                logger.error(`Failed to process message at offset ${message.offset}:`, error);
                throw error;
            }
        },
    });
}

module.exports = { startConsumer };