const express = require("express");
const router = express.Router();

const {
    getAllMechanics,
    addMechanic,
    updateMechanic,
    getAllBays,
    addBay,
    assignBooking,
    getAssignments
} = require("../controllers/garageController");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All garage routes require login (JWT token)
router.use(authenticateToken);

// Mechanics
router.get("/mechanics", getAllMechanics);
router.post("/mechanics", authorizeRoles("admin"), addMechanic);
router.put("/mechanics/:id", authorizeRoles("admin"), updateMechanic);

// Service Bays
router.get("/bays", getAllBays);
router.post("/bays", authorizeRoles("admin"), addBay);

// Assignments
router.post("/assignments", authorizeRoles("admin"), assignBooking);
router.get("/assignments", getAssignments);

module.exports = router;
