const path = require("path");
const fs = require("fs");
const { uploadsDir } = require("../middleware/uploadMiddleware");

// Helper: read owner user ID from filename (e.g. vehicle-user1-1700000-1234.jpg)
const getOwnerIdFromFilename = (filename) => {
    const match = filename.match(/^vehicle-user(\d+)-/);
    return match ? Number(match[1]) : null;
};

// 1. Upload a vehicle image (Multer saves file before this runs)
const uploadVehicleImage = (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please select an image file using the field name 'image'"
        });
    }

    res.status(201).json({
        success: true,
        message: "Vehicle image uploaded successfully",
        file: {
            filename: req.file.filename,
            original_name: req.file.originalname,
            mimetype: req.file.mimetype,
            size_bytes: req.file.size,
            size_kb: Number((req.file.size / 1024).toFixed(2)),
            owner_id: req.user.id,
            url: `/uploads/${req.file.filename}`
        }
    });
};

// 2. View/list uploaded file details (Admin sees all; Customer sees own)
const listUploadedFiles = async (req, res, next) => {
    try {
        // Create folder if missing
        if (!fs.existsSync(uploadsDir)) {
            await fs.promises.mkdir(uploadsDir, { recursive: true });
        }

        const allNames = await fs.promises.readdir(uploadsDir);
        const files = [];

        for (const filename of allNames) {
            const ownerId = getOwnerIdFromFilename(filename);

            // Show only files owned by the user (admin can see all)
            if (req.user.role !== "admin" && ownerId !== req.user.id) {
                continue;
            }

            const filePath = path.join(uploadsDir, filename);
            const stats = await fs.promises.stat(filePath);

            if (!stats.isFile()) {
                continue;
            }

            files.push({
                filename,
                owner_id: ownerId,
                size_bytes: stats.size,
                size_kb: Number((stats.size / 1024).toFixed(2)),
                url: `/uploads/${filename}`,
                uploaded_at: stats.birthtime
            });
        }

        res.status(200).json({
            success: true,
            message: "Uploaded files retrieved successfully",
            count: files.length,
            files
        });

    } catch (error) {
        next(error);
    }
};

// 3. Delete an uploaded file using Node.js fs (Owner or Admin only)
const deleteUploadedFile = async (req, res, next) => {
    try {
        const requestedName = req.params.filename;
        const safeName = path.basename(requestedName);

        // Prevent invalid paths like "../.env"
        if (!requestedName || requestedName !== safeName) {
            return res.status(400).json({
                success: false,
                message: "Invalid filename"
            });
        }

        const filePath = path.join(uploadsDir, safeName);

        // Check if file exists
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Allow only file owner or admin to delete
        const ownerId = getOwnerIdFromFilename(safeName);
        if (req.user.role !== "admin" && ownerId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to delete this file"
            });
        }

        await fs.promises.unlink(filePath);

        res.status(200).json({
            success: true,
            message: "File deleted successfully",
            filename: safeName
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    uploadVehicleImage,
    listUploadedFiles,
    deleteUploadedFile
};
