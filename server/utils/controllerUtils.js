import mongoose from "mongoose";

export const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

export const AppError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

export const validateId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

export const requireRoles = (req, roles) => {
    if (!req.user || !roles.includes(req.user.role)) {
        throw AppError("You are not authorized to perform this action", 403);
    }
};

export const sameId = (a, b) => {
    return String(a) === String(b);
};

export const canManageBranch = (req, branchId) => {
    if (req.user.role === "admin") return true;

    return (req.user.branchIds || []).some(
        id => sameId(id, branchId)
    );
};


export const sendSuccess = (
    res,
    message,
    data = {},
    statusCode = 200
) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data
    });
};

export const checkBranchAccess = (req, branchId) => {
    if (!req.user) {
        throw AppError("Authentication required", 401);
    }

    if (!canManageBranch(req, branchId)) {
        throw AppError("You cannot access this branch", 403);
    }
};