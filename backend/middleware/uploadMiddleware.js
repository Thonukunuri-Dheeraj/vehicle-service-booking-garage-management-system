const path = require("path");
const fs = require("fs");
const multer = require("multer");

// Folder where uploaded vehicle images are stored
const uploadsDir = path.join(__dirname, "../uploads");

// Create backend/uploads folder automatically if it does not exist
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure how and where Multer saves uploaded files
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const randomNum = Math.floor(1000 + Math.random() * 9000);

        // Save owner user ID inside the filename (no database change needed)
        const uniqueName = `vehicle-user${req.user.id}-${Date.now()}-${randomNum}${ext}`;
        cb(null, uniqueName);
    }
});

// Allow only JPG, JPEG, and PNG images
const fileFilter = (req, file, cb) => {
    const allowedExt = [".jpg", ".jpeg", ".png"];
    const allowedMime = ["image/jpeg", "image/png"];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedExt.includes(ext) && allowedMime.includes(file.mimetype)) {
        cb(null, true);
    } else {
        const error = new Error("Only JPG, JPEG, and PNG image files are allowed");
        error.statusCode = 400;
        cb(error, false);
    }
};

// Multer middleware with 2 MB size limit
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2 MB
    }
});

module.exports = {
    upload,
    uploadsDir
};
