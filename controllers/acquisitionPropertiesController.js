const pool = require("../config/db");

const getAcquisitionProperties = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT *
            FROM acquisition_properties
            ORDER BY created_at DESC
        `);

        res.status(200).json({
            properties: result.rows,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch acquisition properties",
        });
    }
};

const getAcquisitionPropertyById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT * FROM acquisition_properties WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Property not found",
            });
        }

        res.status(200).json({
            property: result.rows[0],
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch property",
        });
    }
};

const createAcquisitionProperty = async (req, res) => {
    try {
        const {
            description,
            title_opinion_status,
            title_certification_date,
        } = req.body;

        if (!description) {
            return res.status(400).json({
                message: "Description is required",
            });
        }

        const result = await pool.query(
            `
            INSERT INTO acquisition_properties
            (
                description,
                title_opinion_status,
                title_certification_date
            )
            VALUES ($1, $2, $3)
            RETURNING *
            `,
            [
                description,
                title_opinion_status || null,
                title_certification_date || null,
            ]
        );

        res.status(201).json({
            property: result.rows[0],
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create property",
        });
    }
};

const updateAcquisitionProperty = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            description,
            title_opinion_status,
            title_certification_date,
        } = req.body;

        const result = await pool.query(
            `
            UPDATE acquisition_properties
            SET
                description = $1,
                title_opinion_status = $2,
                title_certification_date = $3,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING *
            `,
            [
                description,
                title_opinion_status || null,
                title_certification_date || null,
                id,
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Property not found",
            });
        }

        res.status(200).json({
            property: result.rows[0],
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update property",
        });
    }
};

const deleteAcquisitionProperty = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            DELETE FROM acquisition_properties
            WHERE id = $1
            RETURNING id
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Property not found",
            });
        }

        res.status(200).json({
            message: "Property deleted successfully",
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete property",
        });
    }
};

module.exports = {
    getAcquisitionProperties,
    getAcquisitionPropertyById,
    createAcquisitionProperty,
    updateAcquisitionProperty,
    deleteAcquisitionProperty,
};