
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const connectDB = require("../config/db");

// User Registration
const registerUser = async (req, res) => {
    let db;

    try {
        const { name, email, phone, password } = req.body;

        // Check required fields
        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Check password length
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        db = await connectDB();

        // Check whether email or phone already exists
        const existingUser = await db.get(
            "SELECT id FROM users WHERE email = ? OR phone = ?",
            [email, phone]
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or phone number already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user into database
        const result = await db.run(
            `INSERT INTO users (name, email, phone, password, role)
             VALUES (?, ?, ?, ?, ?)`,
            [name, email, phone, hashedPassword, "customer"]
        );

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: result.lastID,
                name,
                email,
                phone,
                role: "customer"
            }
        });

    } catch (error) {
        console.error("Registration Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};


// User Login
const loginUser = async (req, res) => {
    let db;

    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        db = await connectDB();

        // Find user by email
        const user = await db.get(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare password with hashed password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};


// Get Logged-in User Profile
const getUserProfile = async (req, res) => {
    let db;

    try {
        db = await connectDB();

        // Find user using ID from JWT token
        const user = await db.get(
            `SELECT id, name, email, phone, role, created_at
             FROM users
             WHERE id = ?`,
            [req.user.id]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            user
        });

    } catch (error) {
        console.error("Profile Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};


// Export all authentication functions
module.exports = {
    registerUser,
    loginUser,
    getUserProfile
};
