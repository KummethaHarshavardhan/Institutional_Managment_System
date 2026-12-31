import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import crypto from "crypto";
import nodemailer from "nodemailer";

import {
    asyncHandler,
    AppError,
    sendSuccess
} from "../utils/controllerUtils.js";

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_ACCESS_SECRET,
        {
            expiresIn: "15m"
        }
    );
};

// EMAIL AND PASSWORD LOGIN
export const login = asyncHandler(async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        throw AppError("Email and password are required");
    }

    const user = await User.findOne({
        email: email.toLowerCase()
    }).select("+passwordHash");

    if (!user) {
        throw AppError("Invalid email or password", 401);
    }

    if (user.status !== "active") {
        throw AppError("Your account is inactive", 403);
    }

    if (!user.passwordHash) {
        throw AppError("Please login using Google", 401);
    }

    const isMatch = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isMatch) {
        throw AppError("Invalid email or password", 401);
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user);

    return sendSuccess(res, "Login successful", {
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            branchIds: user.branchIds,
            mustChangePassword: user.mustChangePassword
        }
    });
});

// GOOGLE OAUTH LOGIN

export const googleLogin = asyncHandler(async (req, res) => {

    const { idToken } = req.body;

    if (!idToken) {
        throw AppError("Google ID token is required", 400);
    }

    // Verify Google ID token
    const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.email_verified) {
        throw AppError("Google email verification failed", 401);
    }

    const email = payload.email.toLowerCase();

    // Check whether email exists in institution database
    const user = await User.findOne({ email });

    // If email does not exist, deny login
    if (!user) {
        throw AppError(
            "Your email is not registered with this institution. Contact the administrator.",
            403
        );
    }

    // Check account status
    if (user.status !== "active") {
        throw AppError("Your account is inactive", 403);
    }

    // Verify Google account linking
    if (user.googleId && user.googleId !== payload.sub) {
        throw AppError("Google account does not match", 403);
    }

    // Link Google ID if not already linked
    if (!user.googleId) {
        user.googleId = payload.sub;
    }

    user.lastLoginAt = new Date();
    await user.save();

    // Generate JWT
    const token = generateToken(user);

    return sendSuccess(res, "Google login successful", {
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            branchIds: user.branchIds,
            mustChangePassword: user.mustChangePassword
        }
    });
});

// CHANGE PASSWORD
export const changePassword = asyncHandler(async (req, res) => {

    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        throw AppError("Both passwords are required");
    }

    if (newPassword.length < 8) {
        throw AppError("Password must contain at least 8 characters");
    }

    const user = await User.findById(req.user.id)
        .select("+passwordHash");

    if (!user || !user.passwordHash) {
        throw AppError("Account not found", 404);
    }

    const isMatch = await bcrypt.compare(
        oldPassword,
        user.passwordHash
    );

    if (!isMatch) {
        throw AppError("Current password is incorrect", 401);
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.mustChangePassword = false;

    await user.save();

    return sendSuccess(res, "Password changed successfully");
});

// GET LOGGED-IN USER
export const getMe = asyncHandler(async (req, res) => {

    const user = await User.findById(req.user.id)
        .select("-passwordHash");

    if (!user) {
        throw AppError("User not found", 404);
    }

    return sendSuccess(res, "User profile fetched", { user });
});


const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

// FORGOT PASSWORD
export const forgotPassword = asyncHandler(async (req, res) => {

    const { email } = req.body;

    if (!email) {
        throw AppError("Email is required");
    }

    const user = await User.findOne({
        email: email.toLowerCase()
    });

    if (!user) {
        throw AppError("If the account exists, a reset link will be sent.");
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before saving in database
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    user.resetPasswordToken = hashedToken;

    user.resetPasswordExpires = new Date(
        Date.now() + 15 * 60 * 1000
    );

    await user.save();

    const resetURL =
        `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    try {

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: "IMS Password Reset",
            html: `
                <h2>Password Reset Request</h2>
                <p>You requested to reset your password.</p>
                <p>Click below to reset your password:</p>
                <a href="${resetURL}">Reset Password</a>
                <p>This link expires in 15 minutes.</p>
            `
        });

    } catch (error) {

        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        throw AppError("Unable to send reset email", 500);
    }

    return sendSuccess(
        res,
        "If the account exists, a reset link will be sent."
    );
});

// RESET PASSWORD
export const resetPassword = asyncHandler(async (req, res) => {

    const { token } = req.params;
    const { newPassword } = req.body;

    if (!token || !newPassword) {
        throw AppError("Token and new password are required");
    }

    if (newPassword.length < 8) {
        throw AppError("Password must contain at least 8 characters");
    }

    // Hash received token
    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() }
    }).select("+passwordHash");

    if (!user) {
        throw AppError("Invalid or expired reset token", 400);
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);

    // Clear reset token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.mustChangePassword = false;

    await user.save();

    return sendSuccess(
        res,
        "Password reset successfully. Please login."
    );
});


// UPDATE LOGGED-IN USER PROFILE
export const updateMe = asyncHandler(async (req, res) => {

    const { name, phone } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
        throw AppError("User not found", 404);
    }

    if (name !== undefined) {
        user.name = name.trim();
    }

    if (phone !== undefined) {
        user.phone = phone;
    }

    await user.save();

    return sendSuccess(res, "Profile updated successfully", {
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            branchIds: user.branchIds
        }
    });
});

