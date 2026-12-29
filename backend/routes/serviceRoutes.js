const express = require("express");
const router = express.Router();

const {
    getAllServices,
    getServiceById
} = require("../controllers/serviceController");

// Public routes so users can browse available services
router.get("/", getAllServices);
router.get("/:id", getServiceById);

module.exports = router;
