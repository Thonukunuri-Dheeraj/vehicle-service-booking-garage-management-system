
const mongoose = require("mongoose");

// Connect to MongoDB without stopping the SQLite server if unavailable
async function connectMongoDB() {
    const mongoUri = process.env.MONGO_URL;

    if (!mongoUri) {
        console.warn("MongoDB skipped: MONGO_URL is not set in backend/.env");
        return false;
    }

    try {
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("MongoDB connected successfully!");
        return true;

    } catch (error) {
        console.error("MongoDB connection failed!");
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);

        if (error.reason?.servers) {
            for (const [address, server] of error.reason.servers) {
                console.log("\nServer:", address);
                console.log("Server type:", server.type);
                console.log(
                    "Server error:",
                    server.error?.message || "None"
                );
            }
        }

        return false;
    }
}

module.exports = connectMongoDB;
