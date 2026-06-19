const logger = require("../config/logger");
const User = require("../models/User");
const Wallet = require("../models/Wallet");

async function seedTestUser() {
    try {
        const existingUser = await User.findOne({
            name: "test-user",
            email: "testuser@yopmail.com"
        });

        if (existingUser) {
            logger.info("Seeder: test-user already exists");
            return;
        }
        else {

            const res = await User.create({
                name: "test-user",
                email: "testuser@yopmail.com",
            });

            await Wallet.create({
                userId: res._id,
                balance: 10000,
                currency: "INR",
            })
            logger.info("Seeder: test-user created with balance 10000");
        }

    } catch (err) {
        logger.error("Seeder error:", err.message);
    }
}

module.exports = { seedTestUser };