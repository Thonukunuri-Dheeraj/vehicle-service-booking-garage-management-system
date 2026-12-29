const express = require("express");
const router = express.Router();

const { getUserProfile } = require("../controllers/authController");
const { updateUserProfile, changePassword } = require("../controllers/userController");
const { authenticateToken } = require("../middleware/authMiddleware");

// View logged-in user profile (reuses existing Phase 3 controller)
router.get("/profile", authenticateToken, getUserProfile);

// Update logged-in user profile
router.put("/profile", authenticateToken, updateUserProfile);

// Change logged-in user password
router.put("/change-password", authenticateToken, changePassword);

module.exports = router;
