const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");

// Update Logged-in User Profile
const updateUserProfile = async (req, res) => {
    let db;

    try {
        const { name, email, phone } = req.body;

        // Check that at least one field is sent
        if (!name && !email && !phone) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email, or phone to update"
            });
        }

        db = await connectDB();

        // Find current user using ID from JWT token
        const currentUser = await db.get(
            "SELECT id, name, email, phone FROM users WHERE id = ?",
            [req.user.id]
        );

        if (!currentUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Keep old values if a field is not provided
        const newName = name ? name.trim() : currentUser.name;
        const newEmail = email ? email.trim() : currentUser.email;
        const newPhone = phone ? phone.trim() : currentUser.phone;

        // Check if email or phone is already used by another user
        const existingUser = await db.get(
            "SELECT id FROM users WHERE (email = ? OR phone = ?) AND id != ?",
            [newEmail, newPhone, req.user.id]
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or phone number is already in use"
            });
        }

        // Update user details in database
        await db.run(
            `UPDATE users
             SET name = ?, email = ?, phone = ?
             WHERE id = ?`,
            [newName, newEmail, newPhone, req.user.id]
        );

        // Fetch updated user (without password)
        const updatedUser = await db.get(
            `SELECT id, name, email, phone, role, created_at
             FROM users
             WHERE id = ?`,
            [req.user.id]
        );

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("Update Profile Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

// Change Logged-in User Password (verifies current password first)
const changePassword = async (req, res) => {
    let db;

    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required"
            });
        }

        if (String(newPassword).length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 6 characters"
            });
        }

        db = await connectDB();

        const user = await db.get(
            "SELECT id, password FROM users WHERE id = ?",
            [req.user.id]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Verify current password using bcrypt
        const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
        if (!isCurrentValid) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        // Hash and save new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.run(
            "UPDATE users SET password = ? WHERE id = ?",
            [hashedPassword, req.user.id]
        );

        res.status(200).json({
            success: true,
            message: "Password updated successfully"
        });

    } catch (error) {
        console.error("Change Password Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    } finally {
        if (db) await db.close();
    }
};

module.exports = {
    updateUserProfile,
    changePassword
};
