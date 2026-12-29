const connectDB = require("../config/db");

// Allowed payment methods (case-insensitive matching)
const ALLOWED_METHODS = {
    cash: "Cash",
    upi: "UPI",
    card: "Card"
};

// Helper query for payment details (never exposes password)
const PAYMENT_DETAILS_QUERY = `
    SELECT
        p.id,
        p.booking_id,
        b.user_id,
        u.name AS customer_name,
        u.email AS customer_email,
        v.vehicle_number,
        s.service_name,
        s.price AS service_price,
        p.amount,
        p.payment_method,
        p.payment_status,
        p.transaction_id,
        p.payment_date
    FROM payments p
    JOIN bookings b ON p.booking_id = b.id
    JOIN users u ON b.user_id = u.id
    JOIN vehicles v ON b.vehicle_id = v.id
    JOIN services s ON b.service_id = s.id
`;

// Helper query for invoice details (never exposes password)
const INVOICE_DETAILS_QUERY = `
    SELECT
        i.id,
        i.booking_id,
        i.invoice_number,
        i.total_amount,
        i.tax_amount,
        i.invoice_date,
        b.user_id,
        u.name AS customer_name,
        u.email AS customer_email,
        u.phone AS customer_phone,
        v.vehicle_number,
        v.brand,
        v.model,
        s.service_name,
        s.price AS service_price,
        b.booking_date,
        b.status AS booking_status,
        p.payment_method,
        p.payment_status,
        p.transaction_id,
        p.payment_date
    FROM invoices i
    JOIN bookings b ON i.booking_id = b.id
    JOIN users u ON b.user_id = u.id
    JOIN vehicles v ON b.vehicle_id = v.id
    JOIN services s ON b.service_id = s.id
    LEFT JOIN payments p ON p.booking_id = i.booking_id AND p.payment_status = 'paid'
`;

// 1. Create a payment for a booking (Simulated - no real gateway)
const createPayment = async (req, res) => {
    let db;

    try {
        const { booking_id, amount, payment_method } = req.body;

        if (!booking_id || amount === undefined || !payment_method) {
            return res.status(400).json({
                success: false,
                message: "booking_id, amount, and payment_method are required"
            });
        }

        // Validate payment method (Cash, UPI, or Card)
        const normalizedMethod = ALLOWED_METHODS[String(payment_method).trim().toLowerCase()];
        if (!normalizedMethod) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment_method. Allowed values: Cash, UPI, Card"
            });
        }

        // Validate amount is a valid positive number
        const numericAmount = Number(amount);
        if (Number.isNaN(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "amount must be a positive number"
            });
        }

        db = await connectDB();

        // Fetch booking and its service price
        const booking = await db.get(
            `SELECT b.id, b.user_id, b.status, s.price AS service_price
             FROM bookings b
             JOIN services s ON b.service_id = s.id
             WHERE b.id = ?`,
            [booking_id]
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Customers can only pay for their own bookings
        if (req.user.role !== "admin" && booking.user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only make payments for your own bookings"
            });
        }

        // Prevent payment for cancelled or rejected bookings
        if (booking.status === "cancelled" || booking.status === "rejected") {
            return res.status(400).json({
                success: false,
                message: `Cannot pay for a booking with status '${booking.status}'`
            });
        }

        // Check payment amount matches the service price
        if (numericAmount !== Number(booking.service_price)) {
            return res.status(400).json({
                success: false,
                message: `Payment amount must match the service price (${booking.service_price})`
            });
        }

        // Prevent duplicate successful payment for the same booking
        const existingPaid = await db.get(
            "SELECT id FROM payments WHERE booking_id = ? AND payment_status = 'paid' LIMIT 1",
            [booking_id]
        );

        if (existingPaid) {
            return res.status(409).json({
                success: false,
                message: "This booking has already been paid"
            });
        }

        // Generate a simple unique transaction ID for academic simulation
        const transactionId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

        const result = await db.run(
            `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_id)
             VALUES (?, ?, ?, 'paid', ?)`,
            [booking_id, numericAmount, normalizedMethod, transactionId]
        );

        const payment = await db.get(
            `${PAYMENT_DETAILS_QUERY} WHERE p.id = ?`,
            [result.lastID]
        );

        res.status(201).json({
            success: true,
            message: "Payment recorded successfully",
            payment
        });

    } catch (error) {
        console.error("Create Payment Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 2. View payment details by ID (Owner or Admin)
const getPaymentById = async (req, res) => {
    let db;

    try {
        const paymentId = req.params.id;

        db = await connectDB();

        const payment = await db.get(
            `${PAYMENT_DETAILS_QUERY} WHERE p.id = ?`,
            [paymentId]
        );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        // Restrict customer access to only their own payments
        if (req.user.role !== "admin" && payment.user_id !== req.user.id) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Payment retrieved successfully",
            payment
        });

    } catch (error) {
        console.error("Get Payment Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 3. View my payment history (Customer)
const getMyPayments = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        const payments = await db.all(
            `${PAYMENT_DETAILS_QUERY}
             WHERE b.user_id = ?
             ORDER BY p.payment_date DESC`,
            [req.user.id]
        );

        res.status(200).json({
            success: true,
            message: "Payment history retrieved successfully",
            count: payments.length,
            payments
        });

    } catch (error) {
        console.error("Get My Payments Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 4. View all payments (Admin only)
const getAllPaymentsAdmin = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        const payments = await db.all(
            `${PAYMENT_DETAILS_QUERY} ORDER BY p.payment_date DESC`
        );

        res.status(200).json({
            success: true,
            message: "All payments retrieved successfully",
            count: payments.length,
            payments
        });

    } catch (error) {
        console.error("Admin Get Payments Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 5. Generate an invoice for a booking (Owner or Admin)
const generateInvoice = async (req, res) => {
    let db;

    try {
        const { booking_id } = req.body;

        if (!booking_id) {
            return res.status(400).json({
                success: false,
                message: "booking_id is required"
            });
        }

        db = await connectDB();

        // Check booking exists and get service price
        const booking = await db.get(
            `SELECT b.id, b.user_id, b.status, s.price AS service_price
             FROM bookings b
             JOIN services s ON b.service_id = s.id
             WHERE b.id = ?`,
            [booking_id]
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Customers can only generate invoices for their own bookings
        if (req.user.role !== "admin" && booking.user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only generate invoices for your own bookings"
            });
        }

        if (booking.status === "cancelled" || booking.status === "rejected") {
            return res.status(400).json({
                success: false,
                message: `Cannot generate an invoice for a '${booking.status}' booking`
            });
        }

        // Prevent duplicate invoice for the same booking
        const existingInvoice = await db.get(
            "SELECT id FROM invoices WHERE booking_id = ?",
            [booking_id]
        );

        if (existingInvoice) {
            return res.status(409).json({
                success: false,
                message: "Invoice already exists for this booking"
            });
        }

        // Generate a unique invoice number
        const year = new Date().getFullYear();
        const randomPart = Math.floor(1000 + Math.random() * 9000);
        const invoiceNumber = `INV-${year}-${booking_id}-${randomPart}`;

        const totalAmount = Number(booking.service_price);
        const taxAmount = 0;

        const result = await db.run(
            `INSERT INTO invoices (booking_id, invoice_number, total_amount, tax_amount)
             VALUES (?, ?, ?, ?)`,
            [booking_id, invoiceNumber, totalAmount, taxAmount]
        );

        const invoice = await db.get(
            `${INVOICE_DETAILS_QUERY} WHERE i.id = ?`,
            [result.lastID]
        );

        res.status(201).json({
            success: true,
            message: "Invoice generated successfully",
            invoice
        });

    } catch (error) {
        console.error("Generate Invoice Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 6. View invoice by booking ID (Owner or Admin)
const getInvoiceByBookingId = async (req, res) => {
    let db;

    try {
        const bookingId = req.params.bookingId;

        db = await connectDB();

        const invoice = await db.get(
            `${INVOICE_DETAILS_QUERY} WHERE i.booking_id = ?`,
            [bookingId]
        );

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found"
            });
        }

        // Restrict customer access to only their own invoices
        if (req.user.role !== "admin" && invoice.user_id !== req.user.id) {
            return res.status(404).json({
                success: false,
                message: "Invoice not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Invoice retrieved successfully",
            invoice
        });

    } catch (error) {
        console.error("Get Invoice Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// 7. View all invoices (Admin only)
const getAllInvoicesAdmin = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        const invoices = await db.all(
            `${INVOICE_DETAILS_QUERY} ORDER BY i.invoice_date DESC`
        );

        res.status(200).json({
            success: true,
            message: "All invoices retrieved successfully",
            count: invoices.length,
            invoices
        });

    } catch (error) {
        console.error("Admin Get Invoices Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

module.exports = {
    createPayment,
    getPaymentById,
    getMyPayments,
    getAllPaymentsAdmin,
    generateInvoice,
    getInvoiceByBookingId,
    getAllInvoicesAdmin
};
