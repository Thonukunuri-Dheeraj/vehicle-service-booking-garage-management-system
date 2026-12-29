const mongoose = require("mongoose");
const Feedback = require("../models/Feedback");
const connectDB = require("../config/db");

// Helper: check if MongoDB is currently connected
const ensureMongoConnected = (res) => {
    if (mongoose.connection.readyState !== 1) {
        res.status(503).json({
            success: false,
            message: "MongoDB is currently unavailable. Please try again later."
        });
        return false;
    }
    return true;
};

// Helper: handle Mongoose validation and invalid ID errors cleanly
const handleFeedbackError = (error, res, next) => {
    if (error.name === "ValidationError") {
        const messages = Object.values(error.errors).map((err) => err.message);
        return res.status(400).json({
            success: false,
            message: messages.join(", ")
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid feedback ID"
        });
    }

    next(error);
};

// 1. Create feedback (POST /api/feedback - JWT required, uses logged-in user's name)
const createFeedback = async (req, res, next) => {
    if (!ensureMongoConnected(res)) return;

    let db;
    try {
        const { rating, comment } = req.body;

        // Fetch logged-in user's name so customers can only submit under their own account
        let customerName = req.body.customer_name;
        if (req.user && req.user.id) {
            db = await connectDB();
            const user = await db.get("SELECT name FROM users WHERE id = ?", [req.user.id]);
            if (user && user.name) {
                customerName = user.name;
            }
        }

        const feedback = await Feedback.create({
            customer_name: customerName,
            rating: Number(rating),
            comment
        });

        res.status(201).json({
            success: true,
            message: "Feedback submitted successfully",
            feedback
        });

    } catch (error) {
        handleFeedbackError(error, res, next);
    } finally {
        if (db) await db.close();
    }
};

// 2. Get all feedback (GET /api/feedback)
const getAllFeedback = async (req, res, next) => {
    if (!ensureMongoConnected(res)) return;

    try {
        const feedbacks = await Feedback.find().sort({ created_at: -1 });

        res.status(200).json({
            success: true,
            message: "Feedback list retrieved successfully",
            count: feedbacks.length,
            feedbacks
        });

    } catch (error) {
        handleFeedbackError(error, res, next);
    }
};

// 3. Get feedback by ID (GET /api/feedback/:id)
const getFeedbackById = async (req, res, next) => {
    if (!ensureMongoConnected(res)) return;

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid feedback ID"
            });
        }

        const feedback = await Feedback.findById(id);

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: "Feedback not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Feedback retrieved successfully",
            feedback
        });

    } catch (error) {
        handleFeedbackError(error, res, next);
    }
};

// 4. Update feedback (PUT /api/feedback/:id)
const updateFeedback = async (req, res, next) => {
    if (!ensureMongoConnected(res)) return;

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid feedback ID"
            });
        }

        const { customer_name, rating, comment } = req.body;
        const updates = {};

        if (customer_name !== undefined) updates.customer_name = customer_name;
        if (rating !== undefined) updates.rating = rating;
        if (comment !== undefined) updates.comment = comment;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide customer_name, rating, or comment to update"
            });
        }

        const feedback = await Feedback.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: "Feedback not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Feedback updated successfully",
            feedback
        });

    } catch (error) {
        handleFeedbackError(error, res, next);
    }
};

// 5. Delete feedback (DELETE /api/feedback/:id)
const deleteFeedback = async (req, res, next) => {
    if (!ensureMongoConnected(res)) return;

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid feedback ID"
            });
        }

        const feedback = await Feedback.findByIdAndDelete(id);

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: "Feedback not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Feedback deleted successfully"
        });

    } catch (error) {
        handleFeedbackError(error, res, next);
    }
};

module.exports = {
    createFeedback,
    getAllFeedback,
    getFeedbackById,
    updateFeedback,
    deleteFeedback
};
