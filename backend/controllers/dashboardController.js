const connectDB = require("../config/db");

// Get Dashboard Summary using async/await and Promise.all()
const getDashboardSummary = async (req, res, next) => {
    let db;

    try {
        db = await connectDB();

        // Run all 6 database queries simultaneously using Promise.all()
        const [
            customersResult,
            vehiclesResult,
            bookingsResult,
            pendingResult,
            completedResult,
            revenueResult
        ] = await Promise.all([
            db.get("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'"),
            db.get("SELECT COUNT(*) AS count FROM vehicles"),
            db.get("SELECT COUNT(*) AS count FROM bookings"),
            db.get("SELECT COUNT(*) AS count FROM bookings WHERE status = 'pending'"),
            db.get("SELECT COUNT(*) AS count FROM bookings WHERE status = 'completed'"),
            db.get("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE payment_status = 'paid'")
        ]);

        res.status(200).json({
            success: true,
            message: "Dashboard summary retrieved successfully",
            summary: {
                total_customers: customersResult.count,
                total_vehicles: vehiclesResult.count,
                total_bookings: bookingsResult.count,
                pending_bookings: pendingResult.count,
                completed_bookings: completedResult.count,
                total_revenue: revenueResult.total
            }
        });

    } catch (error) {
        next(error);
    } finally {
        if (db) await db.close();
    }
};

module.exports = {
    getDashboardSummary
};
