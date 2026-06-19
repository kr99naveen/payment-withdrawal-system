const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const withdrawalRoutes = require("./routes/withdrawal.routes");

const app = express();

app.use(helmet());

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Service is healthy",
    });
});

// ROUTES
app.use("/api", withdrawalRoutes);

module.exports = app;