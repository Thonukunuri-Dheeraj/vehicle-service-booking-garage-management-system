// 404 Not Found Middleware (runs when no route matches)
const notFoundHandler = (req, res, next) => {
    const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
};

// Global Error-Handling Middleware (must have 4 parameters in Express)
const errorHandler = (err, req, res, next) => {
    // If headers were already sent, pass the error to Express default handler
    if (res.headersSent) {
        return next(err);
    }

    // Handle invalid JSON sent in request body
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON format in request body"
        });
    }

    // Handle Multer upload errors (e.g., file larger than 2 MB)
    if (err.name === "MulterError") {
        const message = err.code === "LIMIT_FILE_SIZE"
            ? "File size exceeds the 2 MB limit"
            : err.message;

        return res.status(400).json({
            success: false,
            message
        });
    }

    const statusCode = err.statusCode || err.status || 500;
    const message = statusCode === 500
        ? "Internal server error"
        : err.message;

    console.error("Global Error:", err.message);

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = {
    notFoundHandler,
    errorHandler
};
