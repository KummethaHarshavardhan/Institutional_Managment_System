import Batch from "../models/Batch.js";
import Course from "../models/Course.js";
import User from "../models/User.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess,
    canManageBranch
} from "../utils/controllerUtils.js";

export const createBatch = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const {
        batchName,
        batchCode,
        branch,
        course,
        lecturers,
        startDate,
        endDate
    } = req.body;

    if (!batchName || !batchCode || !branch || !course) {
        throw AppError("Required batch details are missing");
    }

    const courseData = await Course.findById(course);

    if (!courseData) {
        throw AppError("Course not found", 404);
    }

    if (String(courseData.branch) !== String(branch)) {
        throw AppError("Course does not belong to this branch");
    }

    if (lecturers?.length) {
        const validLecturers = await User.countDocuments({
            _id: { $in: lecturers },
            role: "lecturer",
            status: "active",
            branchIds: branch
        });

        if (validLecturers !== new Set(lecturers.map(String)).size) {
            throw AppError("One or more lecturers are invalid");
        }
    }

    const batch = await Batch.create({
        batchName,
        batchCode,
        branch,
        course,
        lecturers: lecturers || [],
        startDate,
        endDate
    });

    return sendSuccess(res, "Batch created", { batch }, 201);
});

export const getBatches = asyncHandler(async (req, res) => {

    const filter = {};

    if (req.user.role === "admin") {
        if (req.query.branch) filter.branch = req.query.branch;
    } else if (req.user.role === "lecturer") {
        filter.lecturers = req.user.id;
    } else {
        filter.branch = { $in: req.user.branchIds };
    }

    const batches = await Batch.find(filter)
        .populate("branch", "branchName")
        .populate("course", "courseName")
        .populate("lecturers", "name email");

    return sendSuccess(res, "Batches fetched", { batches });
});

export const updateBatch = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const batch = await Batch.findById(req.params.id);

    if (!batch) {
        throw AppError("Batch not found", 404);
    }

    const newCourseId = req.body.course || batch.course;
    const newBranchId = req.body.branch || batch.branch;

    const course = await Course.findById(newCourseId);

    if (!course || String(course.branch) !== String(newBranchId)) {
        throw AppError("Course and branch do not match");
    }

    Object.assign(batch, {
        batchName: req.body.batchName ?? batch.batchName,
        batchCode: req.body.batchCode ?? batch.batchCode,
        branch: newBranchId,
        course: newCourseId,
        lecturers: req.body.lecturers ?? batch.lecturers,
        startDate: req.body.startDate ?? batch.startDate,
        endDate: req.body.endDate ?? batch.endDate,
        isActive: req.body.isActive ?? batch.isActive
    });

    await batch.save();

    return sendSuccess(res, "Batch updated", { batch });
});

export const deleteBatch = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const batch = await Batch.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
    );

    if (!batch) {
        throw AppError("Batch not found", 404);
    }

    return sendSuccess(res, "Batch deactivated", { batch });
});