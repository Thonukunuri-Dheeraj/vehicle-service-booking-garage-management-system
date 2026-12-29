const express = require("express");
const router = express.Router();

const { authenticateToken } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");
const {
    uploadVehicleImage,
    listUploadedFiles,
    deleteUploadedFile
} = require("../controllers/uploadController");

// All upload routes require login (JWT token)
router.use(authenticateToken);

// 1. Upload a vehicle image (field name must be 'image')
router.post("/", upload.single("image"), uploadVehicleImage);

// 2. View/list uploaded files
router.get("/", listUploadedFiles);

// 3. Delete an uploaded file (owner or admin only)
router.delete("/:filename", deleteUploadedFile);

module.exports = router;
