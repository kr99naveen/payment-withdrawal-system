const { Kafka, Partitioners } = require("kafkajs");
const env = require("../config/env");

const kafka = new Kafka({
    clientId: env.kafka.clientId,
    brokers: [env.kafka.broker],
});

const producer = kafka.producer({
    createPartitioner: Partitioners.LegacyPartitioner,
});

async function connectProducer() {
    await producer.connect();
    console.log("Kafka Producer connected");
}

async function publishMessage(topic, message) {
    await producer.send({
        topic,
        messages: [{ value: JSON.stringify(message) }],
    });
}

module.exports = {
    connectProducer,
    publishMessage,
};