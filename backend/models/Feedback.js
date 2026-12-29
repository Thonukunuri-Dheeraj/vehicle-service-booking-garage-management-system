const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({
    customer_name: {
        type: String,
        required: [true, "customer_name is required"],
        trim: true
    },
    rating: {
        type: Number,
        required: [true, "rating is required"],
        min: [1, "rating must be at least 1"],
        max: [5, "rating must be at most 5"]
    },
    comment: {
        type: String,
        required: [true, "comment is required"],
        trim: true
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

const Feedback = mongoose.model("Feedback", feedbackSchema);

module.exports = Feedback;
