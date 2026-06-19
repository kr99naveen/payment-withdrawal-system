const mongoose = require("mongoose");

const walletSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            unique: true,
            index: true,
            ref: "User",
        },

        balance: {
            type: Number,
            required: true,
            default: 0,
            min: 0,
            index: true,
        },

        currency: {
            type: String,
            default: "INR",
        },

        version: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

// walletSchema.statics.debitIfSufficient = async function (
//     userId,
//     amount,
//     session
// ) {
//     return this.findOneAndUpdate(
//         {
//             userId,
//             balance: { $gte: amount },
//         },
//         {
//             $inc: {
//                 balance: -amount,
//                 version: 1,
//             },
//         },
//         {
//             new: true,
//             session,
//         }
//     );
// };

module.exports = mongoose.model("Wallet", walletSchema);