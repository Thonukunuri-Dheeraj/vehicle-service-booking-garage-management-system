const express = require("express");
const router = express.Router();

const {
    addVehicle,
    getMyVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
} = require("../controllers/vehicleController");

const { authenticateToken } = require("../middleware/authMiddleware");

// All vehicle routes require login (JWT token)
router.use(authenticateToken);

// 1. Add a vehicle
router.post("/", addVehicle);

// 2. View all my vehicles
router.get("/", getMyVehicles);

// 3. View one vehicle
router.get("/:id", getVehicleById);

// 4. Update my vehicle
router.put("/:id", updateVehicle);

// 5. Delete my vehicle
router.delete("/:id", deleteVehicle);

module.exports = router;
