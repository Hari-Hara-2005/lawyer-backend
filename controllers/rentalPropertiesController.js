const pool = require("../config/db");

// GET all rental properties
const getRentalProperties = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                description,
                ownership_status,
                availability_status,
                created_at,
                updated_at
            FROM rental_properties
            ORDER BY created_at DESC
        `);

        res.status(200).json({
            properties: result.rows,
        });
    } catch (error) {
        console.error("Get rental properties error:", error);

        res.status(500).json({
            message: "Failed to fetch rental properties",
        });
    }
};

// GET single rental property
const getRentalPropertyById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            SELECT
                id,
                description,
                ownership_status,
                availability_status,
                created_at,
                updated_at
            FROM rental_properties
            WHERE id = $1
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Rental property not found",
            });
        }

        res.status(200).json({
            property: result.rows[0],
        });
    } catch (error) {
        console.error("Get rental property error:", error);

        res.status(500).json({
            message: "Failed to fetch rental property",
        });
    }
};

// CREATE rental property
const createRentalProperty = async (req, res) => {
    try {
        const {
            description,
            ownership_status,
            availability_status,
        } = req.body;

        if (!description) {
            return res.status(400).json({
                message: "Description is required",
            });
        }

        const result = await pool.query(
            `
            INSERT INTO rental_properties
            (
                description,
                ownership_status,
                availability_status
            )
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [
                description,
                ownership_status || null,
                availability_status || null,
            ]
        );

        res.status(201).json({
            property: result.rows[0],
        });
    } catch (error) {
        console.error("Create rental property error:", error);

        res.status(500).json({
            message: "Failed to create rental property",
        });
    }
};

// UPDATE rental property
const updateRentalProperty = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            description,
            ownership_status,
            availability_status,
        } = req.body;

        if (!description) {
            return res.status(400).json({
                message: "Description is required",
            });
        }

        const result = await pool.query(
            `
            UPDATE rental_properties
            SET
                description = $1,
                ownership_status = $2,
                availability_status = $3,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING *
            `,
            [
                description,
                ownership_status || null,
                availability_status || null,
                id,
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Rental property not found",
            });
        }

        res.status(200).json({
            property: result.rows[0],
        });
    } catch (error) {
        console.error("Update rental property error:", error);

        res.status(500).json({
            message: "Failed to update rental property",
        });
    }
};

// DELETE rental property
const deleteRentalProperty = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            DELETE FROM rental_properties
            WHERE id = $1
            RETURNING id
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Rental property not found",
            });
        }

        res.status(200).json({
            message: "Rental property deleted successfully",
            id: result.rows[0].id,
        });
    } catch (error) {
        console.error("Delete rental property error:", error);

        res.status(500).json({
            message: "Failed to delete rental property",
        });
    }
};

module.exports = {
    getRentalProperties,
    getRentalPropertyById,
    createRentalProperty,
    updateRentalProperty,
    deleteRentalProperty,
};