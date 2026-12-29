const connectDB = require("../config/db");

// 1. View all available services
const getAllServices = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        const services = await db.all(
            "SELECT * FROM services ORDER BY id ASC"
        );

        res.status(200).json({
            success: true,
            message: "Services retrieved successfully",
            count: services.length,
            services
        });

    } catch (error) {
        console.error("Get Services Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 2. View service details by ID
const getServiceById = async (req, res) => {
    let db;

    try {
        const serviceId = req.params.id;

        db = await connectDB();

        const service = await db.get(
            "SELECT * FROM services WHERE id = ?",
            [serviceId]
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Service retrieved successfully",
            service
        });

    } catch (error) {
        console.error("Get Service Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

module.exports = {
    getAllServices,
    getServiceById
};
