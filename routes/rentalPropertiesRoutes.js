const express = require("express");

const {
    getRentalProperties,
    getRentalPropertyById,
    createRentalProperty,
    updateRentalProperty,
    deleteRentalProperty,
} = require("../controllers/rentalPropertiesController");
const { requireAdminAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// GET all
router.get("/", getRentalProperties);

// GET one
router.get("/:id", getRentalPropertyById);

// CREATE
router.post("/", requireAdminAuth, createRentalProperty);

// UPDATE
router.put("/:id", requireAdminAuth, updateRentalProperty);

// DELETE
router.delete("/:id", requireAdminAuth, deleteRentalProperty);

module.exports = router;