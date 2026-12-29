const connectDB = require("../config/db");

const ALLOWED_AVAILABILITY = ["available", "busy", "inactive"];
const ALLOWED_BAY_STATUS = ["available", "occupied", "maintenance"];

// Helper query for mechanic details with user info (never exposes password)
const MECHANIC_DETAILS_QUERY = `
    SELECT
        m.id,
        m.user_id,
        u.name,
        u.email,
        u.phone,
        m.specialization,
        m.experience,
        m.availability
    FROM mechanics m
    JOIN users u ON m.user_id = u.id
`;

// Helper query for full assignment details
const ASSIGNMENT_DETAILS_QUERY = `
    SELECT
        a.id,
        a.booking_id,
        b.status AS booking_status,
        b.booking_date,
        b.booking_time,
        b.user_id AS customer_id,
        cu.name AS customer_name,
        v.vehicle_number,
        v.brand,
        v.model,
        s.service_name,
        a.mechanic_id,
        mu.name AS mechanic_name,
        m.specialization,
        a.bay_id,
        sb.bay_number,
        sb.bay_type,
        a.assigned_at
    FROM assignments a
    JOIN bookings b ON a.booking_id = b.id
    JOIN users cu ON b.user_id = cu.id
    JOIN vehicles v ON b.vehicle_id = v.id
    JOIN services s ON b.service_id = s.id
    JOIN mechanics m ON a.mechanic_id = m.id
    JOIN users mu ON m.user_id = mu.id
    JOIN service_bays sb ON a.bay_id = sb.id
`;

// 1. View all mechanics
const getAllMechanics = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        const mechanics = await db.all(
            `${MECHANIC_DETAILS_QUERY} ORDER BY m.id ASC`
        );

        res.status(200).json({
            success: true,
            message: "Mechanics retrieved successfully",
            count: mechanics.length,
            mechanics
        });

    } catch (error) {
        console.error("Get Mechanics Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 2. Add a mechanic (Admin only)
const addMechanic = async (req, res) => {
    let db;

    try {
        const { user_id, specialization, experience, availability } = req.body;

        if (!user_id || !specialization) {
            return res.status(400).json({
                success: false,
                message: "user_id and specialization are required"
            });
        }

        const cleanSpec = String(specialization).trim();
        const cleanExp = experience !== undefined ? Number(experience) : 0;
        const cleanAvail = availability ? String(availability).trim() : "available";

        if (!cleanSpec) {
            return res.status(400).json({
                success: false,
                message: "specialization cannot be empty"
            });
        }

        if (Number.isNaN(cleanExp) || cleanExp < 0) {
            return res.status(400).json({
                success: false,
                message: "experience must be a non-negative number"
            });
        }

        if (!ALLOWED_AVAILABILITY.includes(cleanAvail)) {
            return res.status(400).json({
                success: false,
                message: `availability must be one of: ${ALLOWED_AVAILABILITY.join(", ")}`
            });
        }

        db = await connectDB();

        // Check user exists
        const user = await db.get(
            "SELECT id, role FROM users WHERE id = ?",
            [user_id]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check user is not already added as a mechanic
        const existingMechanic = await db.get(
            "SELECT id FROM mechanics WHERE user_id = ?",
            [user_id]
        );

        if (existingMechanic) {
            return res.status(409).json({
                success: false,
                message: "This user is already registered as a mechanic"
            });
        }

        const result = await db.run(
            `INSERT INTO mechanics (user_id, specialization, experience, availability)
             VALUES (?, ?, ?, ?)`,
            [user_id, cleanSpec, cleanExp, cleanAvail]
        );

        // Update user's role to 'mechanic' if they are currently a 'customer'
        if (user.role === "customer") {
            await db.run(
                "UPDATE users SET role = 'mechanic' WHERE id = ?",
                [user_id]
            );
        }

        const mechanic = await db.get(
            `${MECHANIC_DETAILS_QUERY} WHERE m.id = ?`,
            [result.lastID]
        );

        res.status(201).json({
            success: true,
            message: "Mechanic added successfully",
            mechanic
        });

    } catch (error) {
        console.error("Add Mechanic Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 3. Update mechanic details (Admin only)
const updateMechanic = async (req, res) => {
    let db;

    try {
        const mechanicId = req.params.id;
        const { specialization, experience, availability } = req.body;

        if (
            specialization === undefined &&
            experience === undefined &&
            availability === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide specialization, experience, or availability to update"
            });
        }

        db = await connectDB();

        const currentMechanic = await db.get(
            "SELECT * FROM mechanics WHERE id = ?",
            [mechanicId]
        );

        if (!currentMechanic) {
            return res.status(404).json({
                success: false,
                message: "Mechanic not found"
            });
        }

        const newSpec = specialization !== undefined
            ? String(specialization).trim()
            : currentMechanic.specialization;
        const newExp = experience !== undefined
            ? Number(experience)
            : currentMechanic.experience;
        const newAvail = availability !== undefined
            ? String(availability).trim()
            : currentMechanic.availability;

        if (!newSpec) {
            return res.status(400).json({
                success: false,
                message: "specialization cannot be empty"
            });
        }

        if (Number.isNaN(newExp) || newExp < 0) {
            return res.status(400).json({
                success: false,
                message: "experience must be a non-negative number"
            });
        }

        if (!ALLOWED_AVAILABILITY.includes(newAvail)) {
            return res.status(400).json({
                success: false,
                message: `availability must be one of: ${ALLOWED_AVAILABILITY.join(", ")}`
            });
        }

        await db.run(
            `UPDATE mechanics
             SET specialization = ?, experience = ?, availability = ?
             WHERE id = ?`,
            [newSpec, newExp, newAvail, mechanicId]
        );

        const updatedMechanic = await db.get(
            `${MECHANIC_DETAILS_QUERY} WHERE m.id = ?`,
            [mechanicId]
        );

        res.status(200).json({
            success: true,
            message: "Mechanic updated successfully",
            mechanic: updatedMechanic
        });

    } catch (error) {
        console.error("Update Mechanic Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 4. View all service bays
const getAllBays = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        const bays = await db.all(
            "SELECT * FROM service_bays ORDER BY id ASC"
        );

        res.status(200).json({
            success: true,
            message: "Service bays retrieved successfully",
            count: bays.length,
            bays
        });

    } catch (error) {
        console.error("Get Bays Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 5. Add a service bay (Admin only)
const addBay = async (req, res) => {
    let db;

    try {
        const { bay_number, bay_type, status } = req.body;

        if (!bay_number || !bay_type) {
            return res.status(400).json({
                success: false,
                message: "bay_number and bay_type are required"
            });
        }

        const cleanNumber = String(bay_number).trim().toUpperCase();
        const cleanType = String(bay_type).trim();
        const cleanStatus = status ? String(status).trim() : "available";

        if (!cleanNumber || !cleanType) {
            return res.status(400).json({
                success: false,
                message: "bay_number and bay_type cannot be empty"
            });
        }

        if (!ALLOWED_BAY_STATUS.includes(cleanStatus)) {
            return res.status(400).json({
                success: false,
                message: `status must be one of: ${ALLOWED_BAY_STATUS.join(", ")}`
            });
        }

        db = await connectDB();

        const existingBay = await db.get(
            "SELECT id FROM service_bays WHERE bay_number = ?",
            [cleanNumber]
        );

        if (existingBay) {
            return res.status(409).json({
                success: false,
                message: "Service bay number already exists"
            });
        }

        const result = await db.run(
            `INSERT INTO service_bays (bay_number, bay_type, status)
             VALUES (?, ?, ?)`,
            [cleanNumber, cleanType, cleanStatus]
        );

        const bay = await db.get(
            "SELECT * FROM service_bays WHERE id = ?",
            [result.lastID]
        );

        res.status(201).json({
            success: true,
            message: "Service bay added successfully",
            bay
        });

    } catch (error) {
        console.error("Add Bay Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 6. Assign a mechanic and service bay to a booking (Admin only)
const assignBooking = async (req, res) => {
    let db;
    let inTransaction = false;

    try {
        const { booking_id, mechanic_id, bay_id } = req.body;

        if (!booking_id || !mechanic_id || !bay_id) {
            return res.status(400).json({
                success: false,
                message: "booking_id, mechanic_id, and bay_id are required"
            });
        }

        db = await connectDB();

        // Validate booking exists
        const booking = await db.get(
            "SELECT id, status FROM bookings WHERE id = ?",
            [booking_id]
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Do not assign cancelled, rejected, or completed bookings
        if (
            booking.status === "cancelled" ||
            booking.status === "rejected" ||
            booking.status === "completed"
        ) {
            return res.status(400).json({
                success: false,
                message: `Cannot assign a booking with status '${booking.status}'`
            });
        }

        // Prevent duplicate assignment for the same booking
        const existingAssignment = await db.get(
            "SELECT id FROM assignments WHERE booking_id = ?",
            [booking_id]
        );

        if (existingAssignment) {
            return res.status(409).json({
                success: false,
                message: "This booking already has an assignment"
            });
        }

        // Validate mechanic exists and is available
        const mechanic = await db.get(
            "SELECT id, availability FROM mechanics WHERE id = ?",
            [mechanic_id]
        );

        if (!mechanic) {
            return res.status(404).json({
                success: false,
                message: "Mechanic not found"
            });
        }

        if (mechanic.availability !== "available") {
            return res.status(409).json({
                success: false,
                message: `Mechanic is currently ${mechanic.availability} and cannot be assigned`
            });
        }

        // Validate service bay exists and is available
        const bay = await db.get(
            "SELECT id, status FROM service_bays WHERE id = ?",
            [bay_id]
        );

        if (!bay) {
            return res.status(404).json({
                success: false,
                message: "Service bay not found"
            });
        }

        if (bay.status !== "available") {
            return res.status(409).json({
                success: false,
                message: `Service bay is currently ${bay.status} and cannot be assigned`
            });
        }

        // Save assignment and update statuses together in one transaction
        await db.exec("BEGIN TRANSACTION");
        inTransaction = true;

        const result = await db.run(
            `INSERT INTO assignments (booking_id, mechanic_id, bay_id)
             VALUES (?, ?, ?)`,
            [booking_id, mechanic_id, bay_id]
        );

        await db.run(
            "UPDATE mechanics SET availability = 'busy' WHERE id = ?",
            [mechanic_id]
        );

        await db.run(
            "UPDATE service_bays SET status = 'occupied' WHERE id = ?",
            [bay_id]
        );

        await db.run(
            "UPDATE bookings SET status = 'in_progress' WHERE id = ?",
            [booking_id]
        );

        await db.exec("COMMIT");
        inTransaction = false;

        const assignment = await db.get(
            `${ASSIGNMENT_DETAILS_QUERY} WHERE a.id = ?`,
            [result.lastID]
        );

        res.status(201).json({
            success: true,
            message: "Mechanic and service bay assigned successfully",
            assignment
        });

    } catch (error) {
        if (db && inTransaction) {
            await db.exec("ROLLBACK");
        }

        console.error("Assign Booking Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 7. View booking assignments (Admin sees all; Customer sees only their own)
const getAssignments = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        let assignments;
        if (req.user.role === "admin") {
            assignments = await db.all(
                `${ASSIGNMENT_DETAILS_QUERY} ORDER BY a.assigned_at DESC`
            );
        } else {
            assignments = await db.all(
                `${ASSIGNMENT_DETAILS_QUERY}
                 WHERE b.user_id = ?
                 ORDER BY a.assigned_at DESC`,
                [req.user.id]
            );
        }

        res.status(200).json({
            success: true,
            message: "Assignments retrieved successfully",
            count: assignments.length,
            assignments
        });

    } catch (error) {
        console.error("Get Assignments Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

module.exports = {
    getAllMechanics,
    addMechanic,
    updateMechanic,
    getAllBays,
    addBay,
    assignBooking,
    getAssignments
};
