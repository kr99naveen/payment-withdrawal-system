const mongoose = require("mongoose");

const logSchema = new mongoose.Schema(
    {
        referenceId: {
            type: String,
            required: true,
            index: true,
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true,
        },

        type: {
            type: String,
            enum: [
                "WITHDRAWAL_DEBIT",
                "WITHDRAWAL_REFUND",
                "CREDIT",
            ],
            required: true,
        },

        amount: {
            type: Number,
            required: true,
        },

        beforeBalance: Number,

        afterBalance: Number,

        status: {
            type: String,
            enum: ["SUCCESS", "FAILED", "PENDING"],
        },
    },
    { timestamps: true }
);

logSchema.pre("findOneAndUpdate", function () {
    throw new Error("Transaction logs are immutable");
});

module.exports = mongoose.model(
    "TransactionLog",
    logSchema
);