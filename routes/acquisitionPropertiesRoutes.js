const express = require("express");

const {
    getAcquisitionProperties,
    getAcquisitionPropertyById,
    createAcquisitionProperty,
    updateAcquisitionProperty,
    deleteAcquisitionProperty,
} = require("../controllers/acquisitionPropertiesController");
const { requireAdminAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getAcquisitionProperties);

router.get("/:id", getAcquisitionPropertyById);

router.post("/", requireAdminAuth, createAcquisitionProperty);

router.put("/:id", requireAdminAuth, updateAcquisitionProperty);

router.delete("/:id", requireAdminAuth, deleteAcquisitionProperty);

module.exports = router;