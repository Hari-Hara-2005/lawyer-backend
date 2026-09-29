const express = require("express");
const cors = require("cors");
require("dotenv").config();

const acquisitionPropertiesRoutes = require("./routes/acquisitionPropertiesRoutes");
const rentalPropertiesRoutes = require("./routes/rentalPropertiesRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(
    cors({
        origin: "*",
    })
);

app.use(express.json());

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