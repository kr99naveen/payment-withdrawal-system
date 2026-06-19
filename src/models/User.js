const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            index: true,
        },

        status: {
            type: String,
            enum: ["active", "blocked"],
            default: "active",
            index: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);