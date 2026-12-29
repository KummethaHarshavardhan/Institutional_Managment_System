import Branch from "../models/Branch.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// CREATE BRANCH
export const createBranch = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const { branchName, branchCode, address, city, state } = req.body;

    if (!branchName || !branchCode) {
        throw AppError("Branch name and code are required");
    }

    const branch = await Branch.create({
        branchName,
        branchCode,
        address,
        city,
        state,
        createdBy: req.user.id
    });

    return sendSuccess(res, "Branch created", { branch }, 201);
});

// GET BRANCHES
export const getBranches = asyncHandler(async (req, res) => {

    const filter = {};

    if (req.user.role !== "admin") {
        filter._id = { $in: req.user.branchIds };
    }

    const branches = await Branch.find(filter)
        .sort({ createdAt: -1 });

    return sendSuccess(res, "Branches fetched", { branches });
});

// GET SINGLE BRANCH
export const getBranchById = asyncHandler(async (req, res) => {

    const branch = await Branch.findById(req.params.id);

    if (!branch) {
        throw AppError("Branch not found", 404);
    }

    if (
        req.user.role !== "admin" &&
        !req.user.branchIds.some(
            id => String(id) === String(branch._id)
        )
    ) {
        throw AppError("Access denied", 403);
    }

    return sendSuccess(res, "Branch fetched", { branch });
});

// UPDATE BRANCH
export const updateBranch = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const branch = await Branch.findByIdAndUpdate(
        req.params.id,
        {
            $set: {
                branchName: req.body.branchName,
                address: req.body.address,
                city: req.body.city,
                state: req.body.state,
                isActive: req.body.isActive
            }
        },
        { new: true, runValidators: true }
    );

    if (!branch) {
        throw AppError("Branch not found", 404);
    }

    return sendSuccess(res, "Branch updated", { branch });
});

// DELETE / DEACTIVATE BRANCH
export const deleteBranch = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const branch = await Branch.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
    );

    if (!branch) {
        throw AppError("Branch not found", 404);
    }

    return sendSuccess(res, "Branch deactivated", { branch });
});