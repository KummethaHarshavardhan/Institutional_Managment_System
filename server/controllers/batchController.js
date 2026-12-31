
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

// CREATE BATCH - ADMIN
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

        const uniqueLecturers = [...new Set(lecturers.map(String))];

        const validLecturers = await User.countDocuments({
            _id: { $in: uniqueLecturers },
            role: "lecturer",
            status: "active",
            branchIds: branch
        });

        if (validLecturers !== uniqueLecturers.length) {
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

// GET ALL BATCHES
export const getBatches = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin", "lecturer", "student"]);

    const filter = {};

    // ADMIN
    if (req.user.role === "admin") {

        if (req.query.branch) {
            filter.branch = req.query.branch;
        }

    }

    // LECTURER
    else if (req.user.role === "lecturer") {

        filter.lecturers = req.user.id;

        if (req.query.branch) {
            filter.branch = req.query.branch;
        }

    }

    // REGISTER ADMIN AND STUDENT
    else {

        const branchIds = req.user.branchIds || [];

        if (req.query.branch) {

            const allowed = branchIds.some(
                id => String(id) === String(req.query.branch)
            );

            if (!allowed) {
                throw AppError("Access denied to this branch", 403);
            }

            filter.branch = req.query.branch;

        } else {

            filter.branch = { $in: branchIds };
        }
    }

    // FILTER BY COURSE
    if (req.query.course) {
        filter.course = req.query.course;
    }

    // FILTER BY ACTIVE STATUS
    if (req.query.isActive !== undefined) {
        filter.isActive = req.query.isActive === "true";
    }

    // SEARCH BY BATCH NAME OR CODE
    if (req.query.search) {

        const search = req.query.search.trim();

        filter.$or = [
            { batchName: { $regex: search, $options: "i" } },
            { batchCode: { $regex: search, $options: "i" } }
        ];
    }

    const batches = await Batch.find(filter)
        .populate("branch", "branchName branchCode")
        .populate("course", "courseName courseCode")
        .populate("lecturers", "name email")
        .sort({ createdAt: -1 });

    return sendSuccess(res, "Batches fetched", {
        count: batches.length,
        batches
    });
});

// GET BATCH BY ID
export const getBatchById = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin", "lecturer", "student"]);

    const batch = await Batch.findById(req.params.id)
        .populate("branch", "branchName branchCode")
        .populate("course", "courseName courseCode")
        .populate("lecturers", "name email");

    if (!batch) {
        throw AppError("Batch not found", 404);
    }

    if (req.user.role === "lecturer") {

        const assigned = batch.lecturers.some(
            lecturer => String(lecturer._id) === String(req.user.id)
        );

        if (!assigned) {
            throw AppError("Access denied", 403);
        }

    } else if (!canManageBranch(req, batch.branch._id)) {

        throw AppError("Access denied", 403);
    }

    return sendSuccess(res, "Batch fetched", { batch });
});

// UPDATE BATCH - ADMIN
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

    const newLecturers = req.body.lecturers ?? batch.lecturers;

    if (newLecturers.length) {

        const uniqueLecturers = [...new Set(newLecturers.map(String))];

        const validLecturers = await User.countDocuments({
            _id: { $in: uniqueLecturers },
            role: "lecturer",
            status: "active",
            branchIds: newBranchId
        });

        if (validLecturers !== uniqueLecturers.length) {
            throw AppError("One or more lecturers are invalid");
        }
    }

    Object.assign(batch, {
        batchName: req.body.batchName ?? batch.batchName,
        batchCode: req.body.batchCode ?? batch.batchCode,
        branch: newBranchId,
        course: newCourseId,
        lecturers: newLecturers,
        startDate: req.body.startDate ?? batch.startDate,
        endDate: req.body.endDate ?? batch.endDate,
        isActive: req.body.isActive ?? batch.isActive
    });

    await batch.save();

    return sendSuccess(res, "Batch updated", { batch });
});

// DEACTIVATE BATCH - ADMIN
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
