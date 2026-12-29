const express = require("express");
const router = express.Router();

const {
    createPayment,
    getPaymentById,
    getMyPayments,
    getAllPaymentsAdmin,
    generateInvoice,
    getInvoiceByBookingId,
    getAllInvoicesAdmin
} = require("../controllers/paymentController");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All payment and invoice routes require login (JWT token)
router.use(authenticateToken);

// Invoice routes (placed before /:id so Express matches them properly)
router.get("/invoices/admin/all", authorizeRoles("admin"), getAllInvoicesAdmin);
router.post("/invoices", generateInvoice);
router.get("/invoices/:bookingId", getInvoiceByBookingId);

// Admin payment route (placed before /:id)
router.get("/admin/all", authorizeRoles("admin"), getAllPaymentsAdmin);

// Payment routes
router.post("/", createPayment);
router.get("/", getMyPayments);
router.get("/:id", getPaymentById);

module.exports = router;
