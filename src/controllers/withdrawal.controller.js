const { createWithdrawal, getTransactionLogsImpl } = require("../services/withdrawal.service");
const redisClient = require("../cache/redisClient");
const logger = require("../config/logger");

async function withdraw(req, res) {
    try {
        const { userId, amount, destination } = req.body;
        const idempotencyKey = req.idempotencyKey;

        const result = await createWithdrawal({
            userId,
            amount,
            destination,
            idempotencyKey,
        });

        if (!!result?.error) throw result;

        await redisClient.set(
            idempotencyKey,
            JSON.stringify(result),
            {
                EX: 600, // 10 minutes
            }
        );

        return res.status(201).json({
            message: "Withdrawal initiated",
            data: result,
        });
    } catch (err) {
        if (err.message === "INSUFFICIENT_BALANCE") {
            return res.status(400).json({
                message: "Insufficient balance",
            });
        }
        return res.status(500).json({
            message: err?.message?.length <= 60 ? err?.message : "Something went wrong, please try after some time",
        });
    }
}

async function getTransactionLogs(req, res) {
    try {
        const { search = "", page = 1, limit = 20, filter = "" } = req.query;
        if (!!filter && filter != "" && !["SUCCESS", "FAILED", "PENDING"].includes(filter?.toUpperCase()))
            throw {
                message: "Invalid filter"
            }
        const userId = req.params.userId; // for the time being through params, but it will be taken from auth token JWT
        const txnLogs = await getTransactionLogsImpl({ search, filter, userId, page, limit })
        logger.info(txnLogs, "transaction logs ::::::::: ");
        if (!!txnLogs?.error) throw txnLogs;

        return res.status(200).json({
            message: "Logs Fetched",
            data: txnLogs,
        });
    } catch (error) {
        logger.error(error, "error :::: ")
        return res.status(500).json({
            message: error?.message?.length <= 60 ? error?.message : "Something went wrong, please try after some time",
        });
    }
}

module.exports = {
    withdraw,
    getTransactionLogs
};