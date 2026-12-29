const connectDB = require("../config/db");

// 1. Add a new vehicle
const addVehicle = async (req, res) => {
    let db;

    try {
        const { vehicle_number, brand, model, vehicle_type, fuel_type } = req.body;

        // Check required fields
        if (!vehicle_number || !brand || !model || !vehicle_type) {
            return res.status(400).json({
                success: false,
                message: "vehicle_number, brand, model, and vehicle_type are required"
            });
        }

        const cleanNumber = vehicle_number.trim().toUpperCase();
        const cleanBrand = brand.trim();
        const cleanModel = model.trim();
        const cleanType = vehicle_type.trim();
        const cleanFuel = fuel_type ? fuel_type.trim() : null;

        db = await connectDB();

        // Check if vehicle number already exists
        const existingVehicle = await db.get(
            "SELECT id FROM vehicles WHERE vehicle_number = ?",
            [cleanNumber]
        );

        if (existingVehicle) {
            return res.status(409).json({
                success: false,
                message: "Vehicle number is already registered"
            });
        }

        // Insert vehicle for the logged-in user
        const result = await db.run(
            `INSERT INTO vehicles (user_id, vehicle_number, brand, model, vehicle_type, fuel_type)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [req.user.id, cleanNumber, cleanBrand, cleanModel, cleanType, cleanFuel]
        );

        const vehicle = await db.get(
            "SELECT * FROM vehicles WHERE id = ?",
            [result.lastID]
        );

        res.status(201).json({
            success: true,
            message: "Vehicle added successfully",
            vehicle
        });

    } catch (error) {
        console.error("Add Vehicle Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 2. View all vehicles of the logged-in user
const getMyVehicles = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        const vehicles = await db.all(
            "SELECT * FROM vehicles WHERE user_id = ? ORDER BY created_at DESC",
            [req.user.id]
        );

        res.status(200).json({
            success: true,
            message: "Vehicles retrieved successfully",
            count: vehicles.length,
            vehicles
        });

    } catch (error) {
        console.error("Get Vehicles Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 3. View one vehicle belonging to the logged-in user
const getVehicleById = async (req, res) => {
    let db;

    try {
        const vehicleId = req.params.id;

        db = await connectDB();

        const vehicle = await db.get(
            "SELECT * FROM vehicles WHERE id = ? AND user_id = ?",
            [vehicleId, req.user.id]
        );

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Vehicle retrieved successfully",
            vehicle
        });

    } catch (error) {
        console.error("Get Vehicle Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 4. Update a vehicle belonging to the logged-in user
const updateVehicle = async (req, res) => {
    let db;

    try {
        const vehicleId = req.params.id;
        const { vehicle_number, brand, model, vehicle_type, fuel_type } = req.body;

        // Check that at least one field is sent
        if (
            !vehicle_number &&
            !brand &&
            !model &&
            !vehicle_type &&
            fuel_type === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update"
            });
        }

        db = await connectDB();

        // Check vehicle exists and belongs to this user
        const currentVehicle = await db.get(
            "SELECT * FROM vehicles WHERE id = ? AND user_id = ?",
            [vehicleId, req.user.id]
        );

        if (!currentVehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        // Keep old values if not provided
        const newNumber = vehicle_number
            ? vehicle_number.trim().toUpperCase()
            : currentVehicle.vehicle_number;
        const newBrand = brand ? brand.trim() : currentVehicle.brand;
        const newModel = model ? model.trim() : currentVehicle.model;
        const newType = vehicle_type ? vehicle_type.trim() : currentVehicle.vehicle_type;
        const newFuel = fuel_type !== undefined
            ? (fuel_type ? fuel_type.trim() : null)
            : currentVehicle.fuel_type;

        // Check duplicate vehicle number (excluding this vehicle)
        const duplicate = await db.get(
            "SELECT id FROM vehicles WHERE vehicle_number = ? AND id != ?",
            [newNumber, vehicleId]
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: "Vehicle number is already registered"
            });
        }

        await db.run(
            `UPDATE vehicles
             SET vehicle_number = ?, brand = ?, model = ?, vehicle_type = ?, fuel_type = ?
             WHERE id = ? AND user_id = ?`,
            [newNumber, newBrand, newModel, newType, newFuel, vehicleId, req.user.id]
        );

        const updatedVehicle = await db.get(
            "SELECT * FROM vehicles WHERE id = ?",
            [vehicleId]
        );

        res.status(200).json({
            success: true,
            message: "Vehicle updated successfully",
            vehicle: updatedVehicle
        });

    } catch (error) {
        console.error("Update Vehicle Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 5. Delete a vehicle belonging to the logged-in user
const deleteVehicle = async (req, res) => {
    let db;

    try {
        const vehicleId = req.params.id;

        db = await connectDB();

        // Check vehicle exists and belongs to this user
        const vehicle = await db.get(
            "SELECT id FROM vehicles WHERE id = ? AND user_id = ?",
            [vehicleId, req.user.id]
        );

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        // Prevent deletion if bookings already use this vehicle
        const existingBooking = await db.get(
            "SELECT id FROM bookings WHERE vehicle_id = ? LIMIT 1",
            [vehicleId]
        );

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete vehicle because it has existing service bookings"
            });
        }

        await db.run(
            "DELETE FROM vehicles WHERE id = ? AND user_id = ?",
            [vehicleId, req.user.id]
        );

        res.status(200).json({
            success: true,
            message: "Vehicle deleted successfully"
        });

    } catch (error) {
        console.error("Delete Vehicle Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

module.exports = {
    addVehicle,
    getMyVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
};
