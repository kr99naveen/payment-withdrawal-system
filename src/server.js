const app = require("./app");
const connectDB = require("./config/database");
const env = require("./config/env");

const { connectProducer } = require("./kafka/producer");
const { startConsumer } = require("./kafka/consumer");
const { processWithdrawalEvent } = require("./workers/withdrawal.processor");
const { startOutboxWorker } = require("./workers/outbox.worker");
const { seedTestUser } = require("./seed/user.seeder");

async function bootstrap() {
    await connectDB();
    await connectProducer();
    await seedTestUser();
    app.listen(env.port, () => {
        console.log("Server running on port", env.port);
    });

    await startConsumer(processWithdrawalEvent);
    startOutboxWorker();
}

bootstrap();