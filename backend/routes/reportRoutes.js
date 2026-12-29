const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/authMiddleware");
const {
    exportBookingReport,
    downloadReportStream,
    readReportAsBuffer
} = require("../controllers/reportController");

// All report endpoints require JWT authentication
router.use(authenticateToken);

// 1. Export booking report using fs.createWriteStream()
router.post("/export", exportBookingReport);

// 2. Download report using fs.createReadStream() and pipe()
router.get("/:filename/download", downloadReportStream);

// 3. Read report into a Buffer (text, byte length, Base64)
router.get("/:filename/buffer", readReportAsBuffer);

module.exports = router;
