const mongoose = require("mongoose");

const Wallet = require("../models/Wallet");
const Withdrawal = require("../models/Withdrawal");
const TransactionLog = require("../models/TransactionLog");
const OutboxEvent = require("../models/OutboxEvent");
const logger = require("../config/logger");

const { v4: uuidv4 } = require("uuid");

async function createWithdrawal({
    userId,
    amount,
    destination,
    idempotencyKey,
}) {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw {
                message: "Invalid User Id",
                error: true
            };
        }

        const wallet = await Wallet.findOneAndUpdate(
            {
                userId,
                balance: { $gte: amount },
            },
            {
                $inc: { balance: -amount },
            },
            {
                new: true,
                session,
            }
        );

        if (!wallet) {
            throw new Error("INSUFFICIENT_BALANCE");
        }

        const referenceId = uuidv4();

        const beforeBalance = wallet.balance + amount;
        const afterBalance = wallet.balance;

        const withdrawal = await Withdrawal.create(
            [
                {
                    userId,
                    amount,
                    destination,
                    status: "pending",
                    referenceId,
                    idempotencyKey,
                },
            ],
            { session }
        );

        await TransactionLog.create(
            [
                {
                    referenceId,
                    userId,
                    type: "WITHDRAWAL_DEBIT",
                    amount,
                    beforeBalance,
                    afterBalance,
                    status: "SUCCESS",
                },
            ],
            { session }
        );

        await OutboxEvent.create(
            [
                {
                    aggregateType: "WITHDRAWAL",
                    aggregateId: referenceId,
                    eventType: "WITHDRAWAL_CREATED",
                    payload: {
                        withdrawalId: withdrawal[0]._id,
                        userId,
                        amount,
                        destination,
                        idempotencyKey
                    },
                    published: false,
                },
            ],
            { session }
        );

        await session.commitTransaction();

        return {
            withdrawalId: withdrawal[0]._id,
            referenceId,
            status: "pending",
        };
    } catch (err) {
        await session.abortTransaction();
        logger.error(err, "error in update logic ::::::::::: ")
        return {
            error: true,
            message: err.message || "Something went wrong"
        }
    } finally {
        session.endSession();
    }
}

async function getTransactionLogsImpl(payload) {
    try {
        const { search, filter, userId, page = 1, limit = 20 } = payload;

        if (!userId) throw {
            error: true,
            message: "user not found"
        }

        const query = {
            userId,
        };

        if (!!search && search != "") {
            query.destination = {
                $regex: search,
                $options: "i",
            };
        }

        if (!!filter) {
            query.status = filter?.toUpperCase()
        }

        const logs = await TransactionLog.find(query)
            .select("referenceId userId amount beforeBalance afterBalance status createdAt")
            .sort({ createdAt: -1 })
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit))
            .lean();

        const total = await TransactionLog.countDocuments(query);

        return {
            data: logs,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
            },
        };
    } catch (error) {
        logger.error(error, "error in getting logs ::::::::::: ")
        return {
            error: true,
            message: error.message || "Something went wrong"
        }
    }
}

module.exports = {
    createWithdrawal,
    getTransactionLogsImpl
};