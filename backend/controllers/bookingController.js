const connectDB = require("../config/db");

// Allowed booking statuses (matches database CHECK constraint)
const ALLOWED_STATUSES = [
    "pending",
    "approved",
    "in_progress",
    "completed",
    "cancelled",
    "rejected"
];

// Helper query to return booking details with vehicle and service info
const BOOKING_DETAILS_QUERY = `
    SELECT
        b.id,
        b.user_id,
        u.name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,
        b.vehicle_id,
        v.vehicle_number,
        v.brand,
        v.model,
        b.service_id,
        s.service_name,
        s.price,
        b.booking_date,
        b.booking_time,
        b.problem_description,
        b.status,
        b.created_at
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN vehicles v ON b.vehicle_id = v.id
    JOIN services s ON b.service_id = s.id
`;

// 1. Create a service booking (Customer)
const createBooking = async (req, res) => {
    let db;

    try {
        const {
            vehicle_id,
            service_id,
            booking_date,
            booking_time,
            problem_description
        } = req.body;

        // Check required fields
        if (!vehicle_id || !service_id || !booking_date || !booking_time) {
            return res.status(400).json({
                success: false,
                message: "vehicle_id, service_id, booking_date, and booking_time are required"
            });
        }

        const cleanDate = String(booking_date).trim();
        const cleanTime = String(booking_time).trim();
        const cleanDescription = problem_description
            ? String(problem_description).trim()
            : null;

        // Simple date format check (YYYY-MM-DD)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
            return res.status(400).json({
                success: false,
                message: "booking_date must be in YYYY-MM-DD format"
            });
        }

        if (!cleanTime) {
            return res.status(400).json({
                success: false,
                message: "booking_time cannot be empty"
            });
        }

        db = await connectDB();

        // Check that the vehicle exists and belongs to the logged-in user
        const vehicle = await db.get(
            "SELECT id FROM vehicles WHERE id = ? AND user_id = ?",
            [vehicle_id, req.user.id]
        );

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found for this user"
            });
        }

        // Check that the service exists
        const service = await db.get(
            "SELECT id FROM services WHERE id = ?",
            [service_id]
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        // Create booking with default status 'pending'
        const result = await db.run(
            `INSERT INTO bookings (user_id, vehicle_id, service_id, booking_date, booking_time, problem_description)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [req.user.id, vehicle_id, service_id, cleanDate, cleanTime, cleanDescription]
        );

        const booking = await db.get(
            `${BOOKING_DETAILS_QUERY} WHERE b.id = ?`,
            [result.lastID]
        );

        res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking
        });

    } catch (error) {
        console.error("Create Booking Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 2. View my bookings (Customer)
const getMyBookings = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        const bookings = await db.all(
            `${BOOKING_DETAILS_QUERY}
             WHERE b.user_id = ?
             ORDER BY b.created_at DESC`,
            [req.user.id]
        );

        res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get My Bookings Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 3. View my booking by ID (Customer)
const getMyBookingById = async (req, res) => {
    let db;

    try {
        const bookingId = req.params.id;

        db = await connectDB();

        const booking = await db.get(
            `${BOOKING_DETAILS_QUERY}
             WHERE b.id = ? AND b.user_id = ?`,
            [bookingId, req.user.id]
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Booking retrieved successfully",
            booking
        });

    } catch (error) {
        console.error("Get Booking Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 4. Cancel my booking (Customer)
const cancelMyBooking = async (req, res) => {
    let db;

    try {
        const bookingId = req.params.id;

        db = await connectDB();

        // Check booking belongs to logged-in user
        const booking = await db.get(
            "SELECT id, status FROM bookings WHERE id = ? AND user_id = ?",
            [bookingId, req.user.id]
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Prevent cancelling completed, rejected, or already cancelled bookings
        if (
            booking.status === "cancelled" ||
            booking.status === "completed" ||
            booking.status === "rejected"
        ) {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel a booking that is already ${booking.status}`
            });
        }

        await db.run(
            "UPDATE bookings SET status = 'cancelled' WHERE id = ? AND user_id = ?",
            [bookingId, req.user.id]
        );

        const updatedBooking = await db.get(
            `${BOOKING_DETAILS_QUERY} WHERE b.id = ?`,
            [bookingId]
        );

        res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            booking: updatedBooking
        });

    } catch (error) {
        console.error("Cancel Booking Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 5. View all bookings (Admin only, optional ?status= filter)
const getAllBookingsAdmin = async (req, res) => {
    let db;

    try {
        const { status } = req.query;

        if (status && !ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(", ")}`
            });
        }

        db = await connectDB();

        let bookings;
        if (status) {
            bookings = await db.all(
                `${BOOKING_DETAILS_QUERY}
                 WHERE b.status = ?
                 ORDER BY b.created_at DESC`,
                [status]
            );
        } else {
            bookings = await db.all(
                `${BOOKING_DETAILS_QUERY}
                 ORDER BY b.created_at DESC`
            );
        }

        res.status(200).json({
            success: true,
            message: "All bookings retrieved successfully",
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Admin Get Bookings Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 6. Update booking status (Admin only)
const updateBookingStatusAdmin = async (req, res) => {
    let db;

    try {
        const bookingId = req.params.id;
        const { status } = req.body;

        if (!status || !ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Valid status is required. Allowed values: ${ALLOWED_STATUSES.join(", ")}`
            });
        }

        db = await connectDB();

        const booking = await db.get(
            `SELECT b.id, s.price AS service_price
             FROM bookings b
             JOIN services s ON b.service_id = s.id
             WHERE b.id = ?`,
            [bookingId]
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        await db.run(
            "UPDATE bookings SET status = ? WHERE id = ?",
            [status, bookingId]
        );

        const updatedBooking = await db.get(
            `${BOOKING_DETAILS_QUERY} WHERE b.id = ?`,
            [bookingId]
        );

        res.status(200).json({
            success: true,
            message: "Booking status updated successfully",
            booking: updatedBooking
        });

    } catch (error) {
        console.error("Admin Update Booking Status Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    getMyBookingById,
    cancelMyBooking,
    getAllBookingsAdmin,
    updateBookingStatusAdmin
};
