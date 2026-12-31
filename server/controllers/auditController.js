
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

// 1. EMAIL AND PASSWORD LOGIN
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

// 2. GOOGLE LOGIN
export const googleLogin = asyncHandler(async (req, res) => {
    const { idToken } = req.body;

    if (!idToken) {
        throw AppError("Google ID token is required", 400);
    }

    const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.email_verified) {
        throw AppError("Google email verification failed", 401);
    }

    const email = payload.email.toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
        throw AppError(
            "Your email is not registered with this institution. Contact the administrator.",
            403
        );
    }

    if (user.status !== "active") {
        throw AppError("Your account is inactive", 403);
    }

    if (user.googleId && user.googleId !== payload.sub) {
        throw AppError("Google account does not match", 403);
    }

    if (!user.googleId) {
        user.googleId = payload.sub;
    }

    user.lastLoginAt = new Date();
    await user.save();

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

// 3. CHANGE PASSWORD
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

// 4. GET LOGGED-IN USER
export const getMe = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id)
        .select("-passwordHash");

    if (!user) {
        throw AppError("User not found", 404);
    }

    return sendSuccess(res, "User profile fetched", { user });
});

// 5. UPDATE CURRENT USER PROFILE
export const updateMe = asyncHandler(async (req, res) => {
    const { name, phone } = req.body;

    if (name !== undefined && !String(name).trim()) {
        throw AppError("Name cannot be empty", 400);
    }

    const user = await User.findById(req.user.id);

    if (!user) {
        throw AppError("User not found", 404);
    }

    if (name !== undefined) {
        user.name = String(name).trim();
    }

    if (phone !== undefined) {
        user.phone = String(phone).trim();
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

// 6. FORGOT PASSWORD
export const forgotPassword = asyncHandler(async (req, res) => {
    const email = String(req.body.email || "")
        .toLowerCase()
        .trim();

    if (!email) {
        throw AppError("Email is required", 400);
    }

    // Admin-only password reset
    const user = await User.findOne({
        email,
        role: "admin"
    });

    if (!user) {
        return sendSuccess(
            res,
            "If the account exists, a reset email will be sent"
        );
    }

    if (
        !process.env.SMTP_HOST ||
        !process.env.SMTP_USER ||
        !process.env.SMTP_PASS ||
        !process.env.MAIL_FROM
    ) {
        throw AppError(
            "Password reset email is not configured.",
            503
        );
    }

    const rawToken = crypto.randomBytes(32).toString("hex");

    user.passwordResetTokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

    user.passwordResetExpires = new Date(
        Date.now() + 15 * 60 * 1000
    );

    await user.save();

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: String(process.env.SMTP_SECURE || "false") === "true",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    const resetUrl =
        `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;

    try {
        await transporter.sendMail({
            from: process.env.MAIL_FROM,
            to: user.email,
            subject: "IMS Admin password reset",
            text: `Use this link within 15 minutes to reset your password: ${resetUrl}`
        });
    } catch (error) {
        user.passwordResetTokenHash = undefined;
        user.passwordResetExpires = undefined;

        await user.save();

        throw AppError(
            "Unable to send password reset email",
            502
        );
    }

    return sendSuccess(
        res,
        "If the account exists, a reset email will be sent"
    );
});

// 7. RESET PASSWORD
export const resetPassword = asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
        throw AppError(
            "Token and new password are required",
            400
        );
    }

    if (newPassword.length < 8) {
        throw AppError(
            "Password must contain at least 8 characters",
            400
        );
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await User.findOne({
        role: "admin",
        passwordResetTokenHash: tokenHash,
        passwordResetExpires: { $gt: new Date() }
    }).select("+passwordHash");

    if (!user) {
        throw AppError(
            "Reset token is invalid or expired",
            400
        );
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.mustChangePassword = false;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    return sendSuccess(res, "Password reset successfully");
});
