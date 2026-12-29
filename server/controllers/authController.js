import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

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