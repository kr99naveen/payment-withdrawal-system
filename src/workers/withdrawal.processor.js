const Withdrawal = require("../models/Withdrawal");
const TransactionLog = require("../models/TransactionLog");
const redisClient = require("../cache/redisClient");
const Wallet = require("../models/Wallet");

async function mockPaymentGateway() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(Math.random() > 0.5);
        }, 1500);
    });
}

async function processWithdrawalEvent(message) {
    const event = JSON.parse(message.value.toString());
    const { payload } = event;

    const withdrawal = await Withdrawal.findById(payload.withdrawalId);
    if (!withdrawal) return;

    withdrawal.status = "processing";
    await withdrawal.save();

    const success = await mockPaymentGateway();

    if (success) {
        withdrawal.status = "success";
        await withdrawal.save();

        await TransactionLog.updateOne(
            {
                referenceId: withdrawal.referenceId,
                userId: withdrawal.userId
            },
            {
                $set: {
                    type: "WITHDRAWAL_DEBIT",
                    amount: withdrawal.amount,
                    status: "SUCCESS"
                }
            },
        );

        await redisClient.set(
            payload.idempotencyKey,
            JSON.stringify({
                withdrawalId: payload.withdrawalId,
                referenceId: withdrawal.referenceId,
                amount: withdrawal.amount,
                status: "success",
            }),
            {
                EX: 600, // 10 minutes 
            }
        );
    } else {
        withdrawal.status = "failed";
        await withdrawal.save();

        await TransactionLog.updateOne(
            {
                referenceId: withdrawal.referenceId,
                userId: withdrawal.userId
            },
            {
                $set: {
                    type: "WITHDRAWAL_DEBIT",
                    amount: withdrawal.amount,
                    status: "FAILED"
                }
            },
        );

        await Wallet.updateOne(
            {
                userId: withdrawal.userId,
            },
            {
                $inc: { balance: withdrawal.amount },
            }
        )

        await redisClient.set(
            payload.idempotencyKey,
            JSON.stringify({
                withdrawalId: payload.withdrawalId,
                referenceId: withdrawal.referenceId,
                amount: withdrawal.amount,
                status: "failed",
            }),
            {
                EX: 600, // 10 minutes 
            }
        );
    }
}

module.exports = {
    processWithdrawalEvent,
};