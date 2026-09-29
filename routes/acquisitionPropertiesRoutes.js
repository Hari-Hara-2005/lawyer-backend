const express = require("express");

const {
    getAcquisitionProperties,
    getAcquisitionPropertyById,
    createAcquisitionProperty,
    updateAcquisitionProperty,
    deleteAcquisitionProperty,
} = require("../controllers/acquisitionPropertiesController");

const router = express.Router();

router.get("/", getAcquisitionProperties);

router.get("/:id", getAcquisitionPropertyById);

router.post("/", createAcquisitionProperty);

router.put("/:id", updateAcquisitionProperty);

router.delete("/:id", deleteAcquisitionProperty);

module.exports = router;