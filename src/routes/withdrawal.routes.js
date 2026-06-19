const express = require("express");
const { validate } = require('express-validation');

const router = express.Router();

const idempotencyMiddleware = require("../middleware/idempotency.middleware");

const { withdraw, getTransactionLogs } = require("../controllers/withdrawal.controller");
const { withdrawalSchema } = require("../validators/withdrawal.validator");

router.post(
    "/withdraw",
    idempotencyMiddleware,
    validate(withdrawalSchema),
    withdraw
);

router.get(
    "/withdrawal-logs/:userId",
    getTransactionLogs
);

module.exports = router;