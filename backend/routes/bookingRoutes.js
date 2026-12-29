const express = require("express");
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getMyBookingById,
    cancelMyBooking,
    getAllBookingsAdmin,
    updateBookingStatusAdmin
} = require("../controllers/bookingController");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All booking routes require login (JWT token)
router.use(authenticateToken);

// Admin routes (placed before /:id so Express matches them properly)
router.get("/admin/all", authorizeRoles("admin"), getAllBookingsAdmin);
router.put("/admin/:id/status", authorizeRoles("admin"), updateBookingStatusAdmin);

// Customer routes
router.post("/", createBooking);
router.get("/", getMyBookings);
router.get("/:id", getMyBookingById);
router.put("/:id/cancel", cancelMyBooking);

module.exports = router;
