const mongoose = require("mongoose");

const withdrawalSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true,
            ref: "User",
        },

        amount: {
            type: Number,
            required: true,
            min: 1,
        },

        destination: {
            type: String,
            required: true,
            trim: true,
        },

        status: {
            type: String,
            enum: [
                "pending",
                "processing",
                "success",
                "failed",
            ],
            default: "pending",
            index: true,
        },

        referenceId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },

        idempotencyKey: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

// withdrawalSchema.statics.canTransition = function (
//     from,
//     to
// ) {
//     const allowed = {
//         pending: ["processing"],
//         processing: ["success", "failed"],
//         success: [],
//         failed: [],
//     };

//     return allowed[from]?.includes(to);
// };

module.exports = mongoose.model(
    "Withdrawal",
    withdrawalSchema
);