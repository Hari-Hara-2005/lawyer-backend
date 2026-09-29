const express = require("express");

const {
    getRentalProperties,
    getRentalPropertyById,
    createRentalProperty,
    updateRentalProperty,
    deleteRentalProperty,
} = require("../controllers/rentalPropertiesController");

const router = express.Router();

// GET all
router.get("/", getRentalProperties);

// GET one
router.get("/:id", getRentalPropertyById);

// CREATE
router.post("/", createRentalProperty);

// UPDATE
router.put("/:id", updateRentalProperty);

// DELETE
router.delete("/:id", deleteRentalProperty);

module.exports = router;