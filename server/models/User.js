
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        passwordHash: {
            type: String,
            select: false
        },

        googleId: {
            type: String,
            sparse: true,
            unique: true
        },

        role: {
            type: String,
            enum: [
                "admin",
                "register_admin",
                "lecturer",
                "student"
            ],
            required: true
        },

        phone: String,

        branchIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Branch"
        }],
        courseIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course"
        }],

        status: {
            type: String,
            enum: ["active", "inactive", "suspended"],
            default: "active"
        },

        mustChangePassword: {
            type: Boolean,
            default: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        // FORGOT PASSWORD
        resetPasswordToken: {
            type: String,
            select: false
        },

        resetPasswordExpires: {
            type: Date,
            select: false
        },

        lastLoginAt: Date
    },
    { timestamps: true }
);

export default mongoose.model("User", userSchema);
