import User from "../models/User.js";
import bcrypt from "bcryptjs";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// CREATE USER
export const createUser = asyncHandler(async (req, res) => {

    const {
        name,
        email,
        password,
        role,
        phone,
        branchIds
    } = req.body;

    if (!name || !email || !password || !role) {
        throw AppError("Please provide all required fields");
    }

    if (password.length < 8) {
        throw AppError("Password must contain at least 8 characters");
    }

    // Admin creates Register Admin and Lecturer.
    // Register Admin creates Students.
    if (req.user.role === "admin") {
        requireRoles(req, ["admin"]);

        if (!["register_admin", "lecturer"].includes(role)) {
            throw AppError("Admin can create only Register Admin or Lecturer");
        }
    } else if (req.user.role === "register_admin") {
        requireRoles(req, ["register_admin"]);

        if (role !== "student") {
            throw AppError("Register Admin can create only students");
        }
    } else {
        throw AppError("Not authorized", 403);
    }

    const existingUser = await User.findOne({
        email: email.toLowerCase()
    });

    if (existingUser) {
        throw AppError("Email already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const assignedBranches = req.user.role === "register_admin"
        ? req.user.branchIds
        : (branchIds || []);

    if (
        ["register_admin", "lecturer"].includes(role) &&
        (!assignedBranches || assignedBranches.length === 0)
    ) {
        throw AppError("At least one branch must be assigned");
    }

    const user = await User.create({
        name,
        email: email.toLowerCase(),
        passwordHash: hashedPassword,
        role,
        phone,
        branchIds: assignedBranches,
        createdBy: req.user.id,
        mustChangePassword: true
    });

    return sendSuccess(
        res,
        "User created successfully",
        { user },
        201
    );
});

// GET ALL USERS
export const getUsers = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    const filter = {};

    if (req.query.role) {
        filter.role = req.query.role;
    }

    if (req.user.role === "register_admin") {
        filter.branchIds = { $in: req.user.branchIds };
    }

    const users = await User.find(filter)
        .select("-passwordHash")
        .sort({ createdAt: -1 });

    return sendSuccess(res, "Users fetched successfully", {
        users
    });
});

// GET SINGLE USER
export const getUserById = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    const user = await User.findById(req.params.id)
        .select("-passwordHash");

    if (!user) {
        throw AppError("User not found", 404);
    }

    if (
        req.user.role === "register_admin" &&
        !user.branchIds.some(
            id => req.user.branchIds.some(
                branchId => String(branchId) === String(id)
            )
        )
    ) {
        throw AppError("Access denied", 403);
    }

    return sendSuccess(res, "User fetched", { user });
});

// UPDATE USER
export const updateUser = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    const user = await User.findById(req.params.id);

    if (!user) {
        throw AppError("User not found", 404);
    }

    if (req.user.role === "register_admin") {
        if (user.role !== "student") {
            throw AppError("You can update only students", 403);
        }

        const belongsToBranch = user.branchIds.some(
            id => req.user.branchIds.some(
                branchId => String(branchId) === String(id)
            )
        );

        if (!belongsToBranch) {
            throw AppError("Student belongs to another branch", 403);
        }
    }

    const allowedFields = ["name", "phone"];

    if (req.user.role === "admin") {
        allowedFields.push("branchIds", "status");
    }

    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            user[field] = req.body[field];
        }
    });

    await user.save();

    return sendSuccess(res, "User updated", { user });
});

// DEACTIVATE USER
export const deactivateUser = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const user = await User.findByIdAndUpdate(
        req.params.id,
        { status: "inactive" },
        { new: true }
    );

    if (!user) {
        throw AppError("User not found", 404);
    }

    return sendSuccess(res, "User deactivated", { user });
});