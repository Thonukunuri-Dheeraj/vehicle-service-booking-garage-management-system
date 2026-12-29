const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/authMiddleware");
const { getDashboardSummary } = require("../controllers/dashboardController");

// Protected dashboard summary route
router.get("/summary", authenticateToken, getDashboardSummary);

module.exports = router;
