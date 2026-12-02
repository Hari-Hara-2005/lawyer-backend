const express = require("express");
const cors = require("cors");
require("dotenv").config();

const acquisitionPropertiesRoutes = require("./routes/acquisitionPropertiesRoutes");
const rentalPropertiesRoutes = require("./routes/rentalPropertiesRoutes");
const authRoutes = require("./routes/authRoutes");
const { initUsersOnce } = require("./config/initUsers");

const app = express();

const PORT = process.env.PORT || 5000;

const allowedOrigins = [
    "https://genattorneys.com",
    "https://www.genattorneys.com",
    "http://localhost:5173",
    "http://localhost:3000",
];

app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json());

initUsersOnce().catch((err) => {
    console.error("Failed to initialize users table:", err);
});

// Authentication
app.use("/api/auth", authRoutes);

// Acquisition properties
app.use(
    "/api/acquisition-properties",
    acquisitionPropertiesRoutes
);

// Rental / Lease / License properties
app.use(
    "/api/rental-properties",
    rentalPropertiesRoutes
);

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});